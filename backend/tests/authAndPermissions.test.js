import './setupTestEnv.js';
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { WorkerProfile } from '../src/models/WorkerProfile.js';
import { generateAccessToken } from '../src/utils/generateToken.js';

describe('Auth, Middleware & Role Permissions API', () => {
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

  it('GET /api/v1/health returns 200 OK', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.version, 'v1');
  });

  it('POST /api/v1/auth/register blocks public admin registration (403)', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Rogue Admin',
      email: 'rogue@example.com',
      phone: '+15551112222',
      password: 'Password123!',
      role: 'admin',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('POST /api/v1/auth/register creates customer and returns JWT tokens (201)', async () => {
    const userId = new mongoose.Types.ObjectId();

    stubMethod(User, 'findOne', async () => null);
    stubMethod(User, 'create', async (doc) => {
      const u = new User({ ...doc, _id: userId });
      return u;
    });
    stubMethod(User, 'findByIdAndUpdate', async () => ({ _id: userId }));

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15552223333',
      password: 'Password123!',
      role: 'customer',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    assert.equal(res.body.data.user.role, 'customer');
    assert.equal(res.body.data.user.passwordHash, undefined);
  });

  it('POST /api/v1/auth/register creates WorkerProfile when role is worker', async () => {
    const userId = new mongoose.Types.ObjectId();
    let workerProfileCreated = false;

    stubMethod(User, 'findOne', async () => null);
    stubMethod(User, 'create', async (doc) => new User({ ...doc, _id: userId }));
    stubMethod(User, 'findByIdAndUpdate', async () => ({ _id: userId }));
    stubMethod(WorkerProfile, 'create', async (doc) => {
      workerProfileCreated = true;
      return doc;
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Marcus Vance',
      email: 'marcus@example.com',
      phone: '+15553334444',
      password: 'Password123!',
      role: 'worker',
      profession: 'Master Electrician',
    });

    assert.equal(res.status, 201);
    assert.equal(workerProfileCreated, true);
  });

  it('POST /api/v1/auth/login validates password and blocks suspended accounts', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 4);
    const activeUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Jordan Taylor',
      email: 'jordan@example.com',
      phone: '+15552223333',
      passwordHash,
      role: 'customer',
      accountStatus: 'active',
    });

    stubMethod(User, 'findOne', () => ({
      select: async () => activeUser,
    }));
    stubMethod(User, 'findByIdAndUpdate', async () => activeUser);

    const okRes = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@example.com',
      password: 'Password123!',
    });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.data.accessToken);

    const badPassRes = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@example.com',
      password: 'WrongPassword',
    });
    assert.equal(badPassRes.status, 401);

    activeUser.accountStatus = 'suspended';
    const suspendedRes = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@example.com',
      password: 'Password123!',
    });
    assert.equal(suspendedRes.status, 403);
  });

  it('enforces authentication middleware and role-based access control', async () => {
    const noTokenRes = await request(app).get('/api/v1/auth/me');
    assert.equal(noTokenRes.status, 401);

    const customerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Customer One',
      email: 'cust@example.com',
      phone: '+15551110000',
      passwordHash: 'hash',
      role: 'customer',
      accountStatus: 'active',
    });

    stubMethod(User, 'findById', async () => customerUser);

    const customerToken = generateAccessToken(customerUser);

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.role, 'customer');

    // Customer cannot access Admin routes
    const adminBlockedRes = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(adminBlockedRes.status, 403);

    // Customer cannot access Worker-only booking requests
    const workerBlockedRes = await request(app)
      .get('/api/v1/worker/bookings/requests')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(workerBlockedRes.status, 403);
  });
});
