import './setupTestEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

import { User } from '../src/models/User.js';
import { WorkerProfile } from '../src/models/WorkerProfile.js';
import { Category } from '../src/models/Category.js';
import { Address } from '../src/models/Address.js';
import { Booking } from '../src/models/Booking.js';
import { Review } from '../src/models/Review.js';
import { Payment } from '../src/models/Payment.js';
import { Notification } from '../src/models/Notification.js';
import { Report } from '../src/models/Report.js';
import { sanitizeMongoPayload } from '../src/middleware/validateMiddleware.js';
import { validateRequiredEnv } from '../src/config/env.js';

describe('Mongoose Models, Indexes & Security Helpers', () => {
  it('validates User model, hides passwordHash/refreshTokenHash in JSON, and enforces role enum', () => {
    const validUser = new User({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      phone: '+15551234567',
      passwordHash: 'SecurePass123!',
      role: 'customer',
      refreshTokenHash: 'hashed-refresh-token',
    });

    assert.equal(validUser.validateSync(), undefined);
    const json = validUser.toJSON();
    assert.equal(json.passwordHash, undefined);
    assert.equal(json.refreshTokenHash, undefined);
    assert.equal(json.email, 'alex@example.com');

    const invalidRoleUser = new User({
      name: 'Bad Role',
      email: 'bad@example.com',
      phone: '+15550009999',
      passwordHash: 'SecurePass123!',
      role: 'superuser',
    });
    assert.ok(invalidRoleUser.validateSync());
  });

  it('defines GeoJSON Point and 2dsphere index on WorkerProfile', () => {
    const profile = new WorkerProfile({
      user: new mongoose.Types.ObjectId(),
      profession: 'Electrician',
      location: { type: 'Point', coordinates: [-73.9857, 40.7484] },
    });
    assert.equal(profile.validateSync(), undefined);

    const indexes = WorkerProfile.schema.indexes();
    const has2dsphere = indexes.some(([fields]) => fields.location === '2dsphere');
    assert.equal(has2dsphere, true);
  });

  it('defines unique booking index on Review and search indexes on Booking', () => {
    const review = new Review({
      booking: new mongoose.Types.ObjectId(),
      customer: new mongoose.Types.ObjectId(),
      worker: new mongoose.Types.ObjectId(),
      workerProfile: new mongoose.Types.ObjectId(),
      rating: 6,
    });
    assert.ok(review.validateSync(), 'Rating > 5 should fail schema validation');

    const bookingField = Review.schema.path('booking');
    assert.equal(bookingField.options.unique, true);

    const bookingIndexes = Booking.schema.indexes();
    assert.ok(bookingIndexes.length >= 4);
  });

  it('registers all 9 required Mongoose models cleanly', () => {
    assert.ok(User);
    assert.ok(WorkerProfile);
    assert.ok(Category);
    assert.ok(Address);
    assert.ok(Booking);
    assert.ok(Review);
    assert.ok(Payment);
    assert.ok(Notification);
    assert.ok(Report);
  });

  it('strips MongoDB operator keys to prevent NoSQL injection', () => {
    const malicious = {
      email: 'user@example.com',
      $gt: '',
      nested: {
        $ne: null,
        'profile.role': 'admin',
        safeField: 'ok',
      },
    };
    const cleaned = sanitizeMongoPayload(malicious);
    assert.deepEqual(cleaned, {
      email: 'user@example.com',
      nested: { safeField: 'ok' },
    });
  });

  it('throws clear error when required database environment variable is missing', () => {
    assert.throws(
      () =>
        validateRequiredEnv({
          requireDatabase: true,
          config: {
            mongoUri: '',
            jwtAccessSecret: 'a',
            jwtRefreshSecret: 'b',
          },
        }),
      /Missing required environment variable\(s\): MONGODB_URI/
    );
  });
});
