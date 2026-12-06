import './setupTestEnv.js';
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { WorkerProfile } from '../src/models/WorkerProfile.js';
import { Category } from '../src/models/Category.js';
import { generateAccessToken } from '../src/utils/generateToken.js';
import { INITIAL_CATEGORIES } from '../src/scripts/seedCategories.js';

describe('Worker Profile, Worker Search & Category Operations', () => {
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

  it('seeds all 12 expected frontend categories', () => {
    assert.equal(INITIAL_CATEGORIES.length, 12);
    const names = INITIAL_CATEGORIES.map((c) => c.name);
    assert.ok(names.includes('Electrician'));
    assert.ok(names.includes('AC Repair'));
    assert.ok(names.includes('Other Services'));
  });

  it('GET /api/v1/workers searches verified active workers with pagination & filters', async () => {
    const workerUserId = new mongoose.Types.ObjectId();
    let capturedFilter = null;

    stubMethod(User, 'find', () => ({
      select: async () => [{ _id: workerUserId }],
    }));

    stubMethod(WorkerProfile, 'find', (filter) => {
      capturedFilter = filter;
      const chain = {
        populate() {
          return chain;
        },
        sort() {
          return chain;
        },
        skip() {
          return chain;
        },
        limit: async () => [
          {
            _id: new mongoose.Types.ObjectId(),
            user: { _id: workerUserId, name: 'Marcus Vance' },
            profession: 'Master Electrician',
            rating: 4.9,
            startingPrice: 45,
            verificationStatus: 'verified',
            isAvailable: true,
          },
        ],
      };
      return chain;
    });
    stubMethod(WorkerProfile, 'countDocuments', async () => 1);

    const res = await request(app).get(
      '/api/v1/workers?minRating=4.5&maxPrice=80&available=true&page=1&limit=10'
    );

    assert.equal(res.status, 200);
    assert.equal(capturedFilter.verificationStatus, 'verified');
    assert.equal(capturedFilter.isAvailable, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.meta.total, 1);
  });

  it('PUT /api/v1/workers/availability updates worker availability for worker role', async () => {
    const workerUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Marcus Vance',
      email: 'marcus@example.com',
      phone: '+15553334444',
      passwordHash: 'hash',
      role: 'worker',
      accountStatus: 'active',
    });
    const token = generateAccessToken(workerUser);

    stubMethod(User, 'findById', async () => workerUser);
    stubMethod(WorkerProfile, 'findOneAndUpdate', async (_q, update) => ({
      user: workerUser._id,
      isAvailable: update.$set.isAvailable,
    }));

    const res = await request(app)
      .put('/api/v1/workers/availability')
      .set('Authorization', `Bearer ${token}`)
      .send({ isAvailable: false });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.isAvailable, false);
  });

  it('Admin category creation prevents duplicates (409) and allows unique categories (201)', async () => {
    const adminUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Platform Admin',
      email: 'admin@example.com',
      phone: '+15550000001',
      passwordHash: 'hash',
      role: 'admin',
      accountStatus: 'active',
    });
    const adminToken = generateAccessToken(adminUser);

    stubMethod(User, 'findById', async () => adminUser);
    stubMethod(Category, 'findOne', async () => ({
      _id: new mongoose.Types.ObjectId(),
      name: 'Electrician',
    }));

    const dupRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Electrician',
        description: 'Electrical repair services',
      });
    assert.equal(dupRes.status, 409);

    stubMethod(Category, 'findOne', async () => null);
    stubMethod(Category, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    }));

    const okRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Pest Control',
        description: 'Residential pest inspection and treatment',
      });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.data.slug, 'pest-control');
  });
});
