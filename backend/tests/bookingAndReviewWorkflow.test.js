import './setupTestEnv.js';
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { WorkerProfile } from '../src/models/WorkerProfile.js';
import { Category } from '../src/models/Category.js';
import { Booking } from '../src/models/Booking.js';
import { BookingSlotReservation } from '../src/models/BookingSlotReservation.js';
import { Payment } from '../src/models/Payment.js';
import { Notification } from '../src/models/Notification.js';
import { Review } from '../src/models/Review.js';
import { assertValidBookingTransition } from '../src/services/bookingService.js';
import { BOOKING_STATUS } from '../src/constants/bookingStatus.js';
import { generateAccessToken } from '../src/utils/generateToken.js';

describe('Booking Lifecycle, Overlap Prevention & Review Validation', () => {
  const restores = [];

  function stubMethod(obj, method, impl) {
    const original = obj[method];
    obj[method] = impl;
    restores.push(() => {
      obj[method] = original;
    });
  }

  afterEach(() => {
    while (restores.length > 0) {
      restores.pop()();
    }
  });

  it('enforces valid booking transitions and blocks invalid transitions', () => {
    assert.doesNotThrow(() =>
      assertValidBookingTransition(BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED)
    );
    assert.doesNotThrow(() =>
      assertValidBookingTransition(BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.IN_PROGRESS)
    );
    assert.doesNotThrow(() =>
      assertValidBookingTransition(BOOKING_STATUS.IN_PROGRESS, BOOKING_STATUS.COMPLETED)
    );

    assert.throws(
      () => assertValidBookingTransition(BOOKING_STATUS.PENDING, BOOKING_STATUS.COMPLETED),
      /Invalid booking transition/
    );
    assert.throws(
      () => assertValidBookingTransition(BOOKING_STATUS.COMPLETED, BOOKING_STATUS.CANCELLED),
      /Invalid booking transition/
    );
    assert.throws(
      () => assertValidBookingTransition(BOOKING_STATUS.REJECTED, BOOKING_STATUS.CONFIRMED),
      /Invalid booking transition/
    );
  });

  it('POST /api/v1/bookings creates PENDING booking and blocks overlapping slots (409)', async () => {
    const customerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15551112222',
      passwordHash: 'hash',
      role: 'customer',
      accountStatus: 'active',
    });
    const workerUserId = new mongoose.Types.ObjectId();
    const workerProfileId = new mongoose.Types.ObjectId();
    const categoryId = new mongoose.Types.ObjectId();
    const token = generateAccessToken(customerUser);

    stubMethod(User, 'findById', async () => customerUser);
    stubMethod(Category, 'findById', async () => ({
      _id: categoryId,
      name: 'Electrician',
      isActive: true,
    }));
    stubMethod(WorkerProfile, 'findOne', () => ({
      populate: async () => ({
        _id: workerProfileId,
        user: { _id: workerUserId, name: 'Marcus', accountStatus: 'active' },
        verificationStatus: 'verified',
        isAvailable: true,
        startingPrice: 45,
      }),
    }));
    stubMethod(Booking, 'findOne', async () => null);
    stubMethod(Booking, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      bookingCode: 'BK-123456',
      ...doc,
    }));
    stubMethod(Payment, 'create', async (doc) => doc);
    stubMethod(Notification, 'create', async (doc) => doc);

    const payload = {
      workerId: String(workerProfileId),
      categoryId: String(categoryId),
      serviceAddress: '412 Maple Avenue, Apt 4B',
      serviceTitle: 'Panel Inspection',
      scheduledDate: '2026-12-15',
      timeSlot: '10:00 AM - 12:00 PM',
      paymentMethod: 'CASH',
    };

    const createRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.status, 'PENDING');

    // Simulate existing active booking in same slot
    stubMethod(Booking, 'findOne', async () => ({
      _id: new mongoose.Types.ObjectId(),
    }));

    const overlapRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    assert.equal(overlapRes.status, 409);
  });

  it('Worker accepts and rejects pending bookings, and Customer confirms accepted booking', async () => {
    const workerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Marcus Vance',
      email: 'marcus@example.com',
      phone: '+15553334444',
      passwordHash: 'hash',
      role: 'worker',
      accountStatus: 'active',
    });
    const customerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15551112222',
      passwordHash: 'hash',
      role: 'customer',
      accountStatus: 'active',
    });
    const bookingId = new mongoose.Types.ObjectId();
    const workerToken = generateAccessToken(workerUser);
    const customerToken = generateAccessToken(customerUser);

    stubMethod(User, 'findById', async (id) =>
      String(id) === String(workerUser._id) ? workerUser : customerUser
    );
    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      worker: workerUser._id,
      customer: customerUser._id,
      scheduledDate: '2026-12-15',
      timeSlot: '10:00 AM - 12:00 PM',
      status: BOOKING_STATUS.PENDING,
    }));
    stubMethod(BookingSlotReservation, 'create', async (doc) => doc);
    stubMethod(BookingSlotReservation, 'deleteOne', async () => ({ deletedCount: 1 }));
    stubMethod(Booking, 'findOneAndUpdate', async () => ({
      _id: bookingId,
      bookingCode: 'BK-123456',
      customer: customerUser._id,
      worker: workerUser._id,
      serviceTitle: 'Panel Inspection',
      status: BOOKING_STATUS.ACCEPTED,
    }));
    stubMethod(Notification, 'create', async (doc) => doc);

    const acceptRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.status, 'ACCEPTED');

    // Customer confirms accepted booking -> CONFIRMED
    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      worker: workerUser._id,
      customer: customerUser._id,
      scheduledDate: '2026-12-15',
      timeSlot: '10:00 AM - 12:00 PM',
      status: BOOKING_STATUS.ACCEPTED,
    }));
    stubMethod(Booking, 'findOneAndUpdate', async () => ({
      _id: bookingId,
      bookingCode: 'BK-123456',
      customer: customerUser._id,
      worker: workerUser._id,
      serviceTitle: 'Panel Inspection',
      scheduledDate: '2026-12-15',
      status: BOOKING_STATUS.CONFIRMED,
    }));

    const confirmRes = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.status, 'CONFIRMED');

    // Reject without reason fails 400
    const missingReasonRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/reject`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({});
    assert.equal(missingReasonRes.status, 400);

    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      worker: workerUser._id,
      customer: customerUser._id,
      status: BOOKING_STATUS.PENDING,
    }));
    stubMethod(Booking, 'findOneAndUpdate', async () => ({
      _id: bookingId,
      status: BOOKING_STATUS.REJECTED,
      rejectionReason: 'Fully booked',
    }));
    stubMethod(Payment, 'findOneAndUpdate', async () => ({}));

    const rejectRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/reject`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ reason: 'Fully booked' });
    assert.equal(rejectRes.status, 200);
    assert.equal(rejectRes.body.data.status, 'REJECTED');
  });

  it('Cancellation requires reason and blocks cancelling COMPLETED bookings', async () => {
    const customerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15551112222',
      passwordHash: 'hash',
      role: 'customer',
      accountStatus: 'active',
    });
    const bookingId = new mongoose.Types.ObjectId();
    const token = generateAccessToken(customerUser);

    stubMethod(User, 'findById', async () => customerUser);
    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      customer: customerUser._id,
      worker: new mongoose.Types.ObjectId(),
      status: BOOKING_STATUS.COMPLETED,
    }));

    const invalidCancelRes = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: 'Changed my mind' });
    assert.equal(invalidCancelRes.status, 400);
  });

  it('POST /api/v1/reviews validates completed status, prevents duplicates, and updates worker rating', async () => {
    const customerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15551112222',
      passwordHash: 'hash',
      role: 'customer',
      accountStatus: 'active',
    });
    const bookingId = new mongoose.Types.ObjectId();
    const workerProfileId = new mongoose.Types.ObjectId();
    const token = generateAccessToken(customerUser);

    stubMethod(User, 'findById', async () => customerUser);

    // Non-completed booking rejected
    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      customer: customerUser._id,
      worker: new mongoose.Types.ObjectId(),
      workerProfile: workerProfileId,
      status: BOOKING_STATUS.CONFIRMED,
    }));
    const pendingReviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookingId: String(bookingId), rating: 5, comment: 'Great' });
    assert.equal(pendingReviewRes.status, 400);

    // Completed booking succeeds and recalculates rating
    stubMethod(Booking, 'findById', async () => ({
      _id: bookingId,
      customer: customerUser._id,
      worker: new mongoose.Types.ObjectId(),
      workerProfile: workerProfileId,
      status: BOOKING_STATUS.COMPLETED,
    }));
    stubMethod(Review, 'findOne', async () => null);
    stubMethod(Review, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    }));
    stubMethod(Review, 'aggregate', async () => [
      { _id: workerProfileId, avgRating: 4.85, totalReviews: 2 },
    ]);

    let updatedRating = null;
    stubMethod(WorkerProfile, 'findByIdAndUpdate', async (_id, update) => {
      updatedRating = update.rating;
      return update;
    });

    const okReviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookingId: String(bookingId), rating: 5, comment: 'Prompt work' });
    assert.equal(okReviewRes.status, 201);
    assert.equal(updatedRating, 4.85);

    // Duplicate review rejected with 409
    stubMethod(Review, 'findOne', async () => ({
      _id: new mongoose.Types.ObjectId(),
    }));
    const dupReviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookingId: String(bookingId), rating: 4 });
    assert.equal(dupReviewRes.status, 409);
  });
});
