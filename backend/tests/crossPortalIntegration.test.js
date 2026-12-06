import './setupTestEnv.js';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Category } from '../src/models/Category.js';
import { User } from '../src/models/User.js';
import { INITIAL_CATEGORIES } from '../src/scripts/seedCategories.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../src/constants/userRoles.js';

describe('Task 06 Cross-Portal Workflow Integration', () => {
  let mongod;
  let adminToken;
  let customerToken;
  let workerToken;
  let workerProfileId;
  let categoryId;
  let addressId;
  let bookingId;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());

    for (const cat of INITIAL_CATEGORIES.slice(0, 4)) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: { ...cat, isActive: true } },
        { upsert: true }
      );
    }

    await User.create({
      name: 'Admin Reviewer',
      email: 'admin.cross@example.com',
      phone: '+15550001111',
      passwordHash: 'AdminCross123!',
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });
  });

  after(async () => {
    await disconnectDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  it('executes complete Customer <-> Worker <-> Admin booking and review lifecycle', async () => {
    // 1. Admin logs in via POST /auth/login
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin.cross@example.com',
      password: 'AdminCross123!',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.accessToken;

    // 2. Customer registers & adds saved address
    const custReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Maya Patel',
      email: 'maya.cross@example.com',
      phone: '+919876543210',
      password: 'CustomerPass123!',
      role: 'customer',
    });
    assert.equal(custReg.status, 201);
    customerToken = custReg.body.data.accessToken;

    const addrRes = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        label: 'Home',
        street: '42 12th Main Road',
        area: 'Indiranagar',
        city: 'Bengaluru',
        postalCode: '560038',
        isDefault: true,
      });
    assert.equal(addrRes.status, 201);
    addressId = addrRes.body.data._id;

    // 3. Worker registers & updates WorkerProfile services (categories, skills, pricingType, bio)
    const workerReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Rohan Sharma',
      email: 'rohan.cross@example.com',
      phone: '+919811112222',
      password: 'WorkerPass123!',
      role: 'worker',
      profession: 'Master Electrician',
    });
    assert.equal(workerReg.status, 201);
    workerToken = workerReg.body.data.accessToken;

    const catRes = await request(app).get('/api/v1/categories');
    assert.equal(catRes.status, 200);
    categoryId = catRes.body.data[0]._id;

    const profileUpdate = await request(app)
      .put('/api/v1/workers/profile')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        categories: [categoryId],
        skills: ['MCB Panel Repair', 'Wiring Inspection'],
        startingPrice: 650,
        pricingType: 'starting',
        bio: 'Certified technician serving East Bengaluru.',
        locationLabel: 'Indiranagar, Bengaluru',
        serviceAreas: ['Indiranagar', 'Koramangala'],
      });
    assert.equal(profileUpdate.status, 200);
    workerProfileId = profileUpdate.body.data._id;

    // Toggle availability on
    const availRes = await request(app)
      .put('/api/v1/workers/availability')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ isAvailable: true });
    assert.equal(availRes.status, 200);
    assert.equal(availRes.body.data.isAvailable, true);

    // 4. Admin inspects pending worker & approves
    const workersAdminList = await request(app)
      .get('/api/v1/admin/workers')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(workersAdminList.status, 200);
    assert.ok(workersAdminList.body.data.some((w) => w._id === workerProfileId));

    const approveRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'All checks passed' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.verificationStatus, 'verified');

    // 5. Customer discovers verified worker via /workers
    const searchRes = await request(app)
      .get('/api/v1/workers')
      .query({ category: categoryId, location: 'Indiranagar', availableOnly: 'true' });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0]._id, workerProfileId);

    // 6. Customer creates booking
    const createBookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        workerId: workerProfileId,
        categoryId,
        addressId,
        serviceAddress: '42 12th Main Road, Indiranagar, Bengaluru',
        serviceTitle: 'MCB Trip Diagnosis',
        description: 'Living room breaker keeps tripping.',
        scheduledDate: '2026-12-22',
        timeSlot: '10:00 AM - 12:00 PM',
        paymentMethod: 'UPI',
      });
    assert.equal(createBookingRes.status, 201);
    assert.equal(createBookingRes.body.data.status, 'PENDING');
    bookingId = createBookingRes.body.data._id;

    // 7. Worker sees request & accepts -> ACCEPTED
    const reqListRes = await request(app)
      .get('/api/v1/worker/bookings/requests')
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(reqListRes.status, 200);
    assert.equal(reqListRes.body.data.length, 1);
    assert.equal(reqListRes.body.data[0]._id, bookingId);

    const acceptRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.status, 'ACCEPTED');

    // 8. Customer confirms ACCEPTED -> CONFIRMED
    const confirmRes = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.status, 'CONFIRMED');

    // 9. Worker starts -> IN_PROGRESS and completes -> COMPLETED with finalPrice
    const startRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/start`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(startRes.status, 200);
    assert.equal(startRes.body.data.status, 'IN_PROGRESS');

    const completeRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/complete`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ finalPrice: 800 });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.data.status, 'COMPLETED');
    assert.equal(completeRes.body.data.finalPrice, 800);

    // 10. Customer submits review & Admin sees updated metrics
    const reviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId, rating: 5, comment: 'Fixed quickly and cleanly!' });
    assert.equal(reviewRes.status, 201);

    const workerDetailRes = await request(app).get(`/api/v1/workers/${workerProfileId}`);
    assert.equal(workerDetailRes.status, 200);
    assert.equal(workerDetailRes.body.data.rating, 5);
    assert.equal(workerDetailRes.body.data.reviewsCount, 1);
    assert.equal(workerDetailRes.body.data.completedJobs, 1);

    const adminDash = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.data.completedBookings, 1);
    assert.equal(adminDash.body.data.verifiedWorkers, 1);
  });
});
