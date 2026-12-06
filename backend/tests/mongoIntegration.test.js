import './setupTestEnv.js';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Category } from '../src/models/Category.js';
import { User } from '../src/models/User.js';
import { Payment } from '../src/models/Payment.js';
import { BookingSlotReservation } from '../src/models/BookingSlotReservation.js';
import { INITIAL_CATEGORIES } from '../src/scripts/seedCategories.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../src/constants/userRoles.js';
import { generateAccessToken } from '../src/utils/generateToken.js';

describe('Real MongoDB (Memory Server) End-to-End Integration Suite', () => {
  let mongod;
  let adminToken;
  let customerToken;
  let customerCookies;
  let workerToken;
  let workerProfileId;
  let categoryId;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
  });

  after(async () => {
    await disconnectDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  it('reports database as connected on GET /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.database, 'connected');
    assert.ok(res.body.data.timestamp);
  });

  it('seeds all 12 categories and provisions admin securely', async () => {
    for (const cat of INITIAL_CATEGORIES) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: { ...cat, isActive: true } },
        { upsert: true }
      );
    }

    const catRes = await request(app).get('/api/v1/categories');
    assert.equal(catRes.status, 200);
    assert.equal(catRes.body.data.length, 12);
    categoryId = catRes.body.data.find((c) => c.slug === 'electrician')._id;

    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin.test@example.com',
      phone: '+15559990001',
      passwordHash: 'AdminStrongPass123!',
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });
    adminToken = generateAccessToken(adminUser);
    assert.ok(adminToken);
  });

  it('registers customer & worker, sets HttpOnly refresh cookie, rotates & logs out', async () => {
    const custReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Jordan Taylor',
      email: 'jordan.int@example.com',
      phone: '+15558880001',
      password: 'Password123!',
      role: 'customer',
    });
    assert.equal(custReg.status, 201);
    customerToken = custReg.body.data.accessToken;
    customerCookies = custReg.headers['set-cookie'];
    assert.ok(
      customerCookies?.some(
        (c) => c.startsWith('refreshToken=') && c.includes('HttpOnly')
      )
    );

    // Duplicate email rejected by MongoDB/service
    const dupRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Duplicate',
      email: 'jordan.int@example.com',
      phone: '+15558889999',
      password: 'Password123!',
      role: 'customer',
    });
    assert.equal(dupRes.status, 409);

    // Refresh token rotation via HttpOnly cookie
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', customerCookies)
      .send({});
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);
    const rotatedCookies = refreshRes.headers['set-cookie'];

    // Old refresh token is invalidated after rotation
    const replayRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', customerCookies)
      .send({});
    assert.equal(replayRes.status, 401);
    customerCookies = rotatedCookies;

    // Register worker
    const wrkReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Marcus Vance',
      email: 'marcus.int@example.com',
      phone: '+15557770001',
      password: 'Password123!',
      role: 'worker',
      profession: 'Master Electrician',
      experienceYears: 11,
    });
    assert.equal(wrkReg.status, 201);
    workerToken = wrkReg.body.data.accessToken;

    // Logout clears refresh cookie
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(logoutRes.status, 200);
  });

  it('approves worker via Admin API, updates GeoJSON profile, and discovers via geo query', async () => {
    const profileRes = await request(app)
      .get('/api/v1/workers/profile')
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(profileRes.status, 200);
    workerProfileId = profileRes.body.data._id;

    // Update worker profile with category & GeoJSON coordinates
    const updateRes = await request(app)
      .put('/api/v1/workers/profile')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        categories: [categoryId],
        skills: ['Circuit Panels', 'EV Chargers'],
        startingPrice: 55,
        locationLabel: 'Downtown & Midtown',
        coordinates: [-73.9857, 40.7484],
      });
    assert.equal(updateRes.status, 200);

    // Before approval, public search returns 0
    const unverifiedList = await request(app).get('/api/v1/workers');
    assert.equal(unverifiedList.body.data.length, 0);

    // Admin approves worker
    const approveRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Verified in integration test' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.verificationStatus, 'verified');

    // Public geo-search finds worker within 10km
    const geoSearch = await request(app).get(
      '/api/v1/workers?lat=40.7484&lng=-73.9857&radiusKm=10&minPrice=40&maxPrice=100'
    );
    assert.equal(geoSearch.status, 200);
    assert.equal(geoSearch.body.data.length, 1);
    assert.equal(geoSearch.body.data[0].startingPrice, 55);
  });

  it('executes full booking lifecycle, blocks concurrent slot overlap, releases on cancel, and records review + payment', async () => {
    // 1. Customer creates two pending requests for the same slot
    const reqPayload = {
      workerId: workerProfileId,
      categoryId,
      serviceAddress: '412 Maple Avenue, Apt 4B',
      serviceTitle: 'Panel Inspection',
      scheduledDate: '2026-12-20',
      timeSlot: '10:00 AM - 12:00 PM',
      paymentMethod: 'UPI',
    };

    const bookingA = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(reqPayload);
    assert.equal(bookingA.status, 201);
    const bookingAId = bookingA.body.data._id;

    // Attempting second booking while first is active is blocked (409)
    const bookingOverlap = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(reqPayload);
    assert.equal(bookingOverlap.status, 409);

    // 2. Worker accepts Booking A -> ACCEPTED (creates BookingSlotReservation)
    const acceptRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingAId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.status, 'ACCEPTED');

    const reservation = await BookingSlotReservation.findOne({
      booking: bookingAId,
    });
    assert.ok(reservation);

    // 3. Customer confirms Booking A -> CONFIRMED
    const confirmRes = await request(app)
      .patch(`/api/v1/bookings/${bookingAId}/confirm`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.status, 'CONFIRMED');

    // 4. Worker starts -> IN_PROGRESS
    const startRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingAId}/start`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(startRes.status, 200);
    assert.equal(startRes.body.data.status, 'IN_PROGRESS');

    // 5. Worker completes -> COMPLETED & records Payment
    const completeRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingAId}/complete`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ finalPrice: 65, paymentMethod: 'UPI', transactionRef: 'UPI-DEMO-901' });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.data.status, 'COMPLETED');

    const payment = await Payment.findOne({ booking: bookingAId });
    assert.equal(payment.status, 'RECORDED');
    assert.equal(payment.amount, 65);
    assert.equal(payment.transactionRef, 'UPI-DEMO-901');

    // 6. Customer reviews completed booking & prevents duplicate review
    const reviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId: bookingAId, rating: 5, comment: 'Clean inspection!' });
    assert.equal(reviewRes.status, 201);

    const dupReview = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId: bookingAId, rating: 4, comment: 'Second attempt' });
    assert.equal(dupReview.status, 409);

    // 7. Create another booking on a new slot, accept, cancel, verify slot reservation is freed
    const slot2Payload = {
      ...reqPayload,
      scheduledDate: '2026-12-21',
    };
    const bookingC = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(slot2Payload);
    assert.equal(bookingC.status, 201);
    const bookingCId = bookingC.body.data._id;

    await request(app)
      .patch(`/api/v1/worker/bookings/${bookingCId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);

    const cancelRes = await request(app)
      .patch(`/api/v1/bookings/${bookingCId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ reason: 'Rescheduling to next week' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'CANCELLED');

    const freedReservation = await BookingSlotReservation.findOne({
      booking: bookingCId,
    });
    assert.equal(freedReservation, null);
  });
});
