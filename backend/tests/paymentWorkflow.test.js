import './setupTestEnv.js';
import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { User } from '../src/models/User.js';
import { Category } from '../src/models/Category.js';
import { WorkerProfile } from '../src/models/WorkerProfile.js';
import { Booking } from '../src/models/Booking.js';
import { Payment } from '../src/models/Payment.js';
import { WebhookEvent } from '../src/models/WebhookEvent.js';
import { Notification } from '../src/models/Notification.js';
import { ACCOUNT_STATUSES, USER_ROLES, VERIFICATION_STATUSES } from '../src/constants/userRoles.js';
import { BOOKING_STATUS } from '../src/constants/bookingStatus.js';
import { generateAccessToken } from '../src/utils/generateToken.js';
import {
  setRazorpayProviderOverride,
  resetRazorpayProviderOverride,
} from '../src/services/razorpayClient.js';

const TEST_KEY_ID = 'rzp_test_automatedSuiteKey1';
const TEST_KEY_SECRET = 'test_only_hmac_signing_secret_not_real';
const TEST_WEBHOOK_SECRET = 'test_only_webhook_secret_not_real';

function signCheckout(orderId, paymentId, secret = TEST_KEY_SECRET) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function signWebhook(rawJsonString, secret = TEST_WEBHOOK_SECRET) {
  return crypto
    .createHmac('sha256', secret)
    .update(Buffer.from(rawJsonString, 'utf8'))
    .digest('hex');
}

describe('Razorpay & Cash Payment Gateway Workflow Suite', () => {
  let mongod;
  let adminUser;
  let customerA;
  let customerB;
  let workerUser;
  let workerProfile;
  let category;

  let adminToken;
  let customerAToken;
  let customerBToken;
  let workerToken;

  let orderCounter = 0;
  let gatewayPaymentsById = new Map();
  let createOrderOverride = null;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());

    category = await Category.create({
      name: 'Plumbing',
      slug: 'plumbing-pay-test',
      description: 'Pipe & fixture repair',
      basePrice: 500,
      isActive: true,
    });

    adminUser = await User.create({
      name: 'Platform Admin',
      email: 'admin.pay@example.com',
      phone: '+919900000001',
      passwordHash: 'AdminPass123!',
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    customerA = await User.create({
      name: 'Aarav Customer',
      email: 'aarav.pay@example.com',
      phone: '+919900000002',
      passwordHash: 'Pass123!',
      role: USER_ROLES.CUSTOMER,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    customerB = await User.create({
      name: 'Riya Other',
      email: 'riya.pay@example.com',
      phone: '+919900000003',
      passwordHash: 'Pass123!',
      role: USER_ROLES.CUSTOMER,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    workerUser = await User.create({
      name: 'Vikram Technician',
      email: 'vikram.pay@example.com',
      phone: '+919900000004',
      passwordHash: 'Pass123!',
      role: USER_ROLES.WORKER,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    workerProfile = await WorkerProfile.create({
      user: workerUser._id,
      bio: 'Master plumber',
      serviceCategories: [category._id],
      experienceYears: 5,
      hourlyRate: 450,
      verificationStatus: VERIFICATION_STATUSES.VERIFIED,
      isAvailable: true,
    });

    adminToken = generateAccessToken(adminUser);
    customerAToken = generateAccessToken(customerA);
    customerBToken = generateAccessToken(customerB);
    workerToken = generateAccessToken(workerUser);
  });

  after(async () => {
    resetRazorpayProviderOverride();
    await disconnectDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
    await Payment.deleteMany({});
    await WebhookEvent.deleteMany({});
    await Notification.deleteMany({});
    gatewayPaymentsById = new Map();
    createOrderOverride = null;

    setRazorpayProviderOverride({
      config: {
        keyId: TEST_KEY_ID,
        keySecret: TEST_KEY_SECRET,
        webhookSecret: TEST_WEBHOOK_SECRET,
        mode: 'test',
      },
      createOrder: async ({ amount, currency, receipt, notes }) => {
        if (createOrderOverride) {
          return createOrderOverride({ amount, currency, receipt, notes });
        }
        orderCounter += 1;
        return {
          id: `order_test_${orderCounter}`,
          entity: 'order',
          amount,
          currency,
          receipt,
          status: 'created',
          notes,
        };
      },
      fetchPayment: async (razorpayPaymentId) => {
        const record = gatewayPaymentsById.get(razorpayPaymentId);
        if (!record) {
          throw new Error(`Mock gateway payment ${razorpayPaymentId} not found`);
        }
        return record;
      },
    });
  });

  afterEach(() => {
    resetRazorpayProviderOverride();
  });

  async function seedBooking({
    status = BOOKING_STATUS.COMPLETED,
    finalPrice = 1250,
    estimatedPrice = 900,
    customer = customerA._id,
    paymentMethod = 'CASH',
  } = {}) {
    const code = `BK-TEST-${Math.floor(100000 + Math.random() * 899999)}`;
    const booking = await Booking.create({
      bookingCode: code,
      customer,
      worker: workerUser._id,
      workerProfile: workerProfile._id,
      category: category._id,
      serviceTitle: 'Bathroom Tap & Mixer Repair',
      description: 'Fix leaking mixer',
      serviceAddress: '42 MG Road, Bengaluru',
      scheduledDate: '2026-12-20',
      timeSlot: '10:00 - 11:00',
      estimatedPrice,
      finalPrice: status === BOOKING_STATUS.COMPLETED ? finalPrice : null,
      status,
      paymentMethod,
    });

    const amount = status === BOOKING_STATUS.COMPLETED ? finalPrice : estimatedPrice;
    const payment = await Payment.create({
      booking: booking._id,
      customer,
      worker: workerUser._id,
      amount,
      amountPaise: Math.round(amount * 100),
      currency: 'INR',
      method: paymentMethod,
      provider: 'manual',
      status: 'PENDING',
    });

    return { booking, payment };
  }

  it('creates Razorpay order server-side with paise calculation and reuses active order', async () => {
    const { booking } = await seedBooking({ finalPrice: 1499.5 });

    let gatewayCallCount = 0;
    createOrderOverride = async ({ amount, currency, receipt, notes }) => {
      gatewayCallCount += 1;
      orderCounter += 1;
      return {
        id: `order_reusable_${orderCounter}`,
        amount,
        currency,
        receipt,
        notes,
        status: 'created',
      };
    };

    const res1 = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });

    assert.equal(res1.status, 201);
    assert.equal(res1.body.data.amount, 1499.5);
    assert.equal(res1.body.data.amountPaise, 149950);
    assert.equal(res1.body.data.currency, 'INR');
    assert.equal(res1.body.data.keyId, TEST_KEY_ID);
    assert.equal(res1.body.data.keySecret, undefined);
    assert.equal(gatewayCallCount, 1);

    // Calling again reuses the existing CREATED Razorpay order without calling gateway again
    const res2 = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });

    assert.equal(res2.status, 201);
    assert.equal(res2.body.data.orderId, res1.body.data.orderId);
    assert.equal(gatewayCallCount, 1);
  });

  it('rejects order creation for non-owner, worker, or non-COMPLETED booking', async () => {
    const { booking: completedBooking } = await seedBooking({
      status: BOOKING_STATUS.COMPLETED,
    });
    const { booking: pendingBooking } = await seedBooking({
      status: BOOKING_STATUS.CONFIRMED,
    });

    const otherCustRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({ bookingId: String(completedBooking._id) });
    assert.equal(otherCustRes.status, 403);

    const workerRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ bookingId: String(completedBooking._id) });
    assert.equal(workerRes.status, 403);

    const pendingRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(pendingBooking._id) });
    assert.equal(pendingRes.status, 400);
  });

  it('rejects gateway amount mismatch cleanly when gateway returns tampered paise amount', async () => {
    const { booking } = await seedBooking({ finalPrice: 1000 });
    createOrderOverride = async ({ currency, receipt }) => ({
      id: 'order_tampered_amount',
      amount: 100, // mismatched!
      currency,
      receipt,
      status: 'created',
    });

    const res = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });

    assert.equal(res.status, 502);
  });

  it('verifies HMAC signature + captured status, updates Payment & Booking, hides signature, and notifies parties', async () => {
    const { booking } = await seedBooking({ finalPrice: 1200 });

    const orderRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });
    assert.equal(orderRes.status, 201);
    const { orderId, amountPaise } = orderRes.body.data;

    const paymentId = 'pay_captured_001';
    gatewayPaymentsById.set(paymentId, {
      id: paymentId,
      order_id: orderId,
      amount: amountPaise,
      currency: 'INR',
      status: 'captured',
      method: 'upi',
    });

    const signature = signCheckout(orderId, paymentId);

    const verifyRes = await request(app)
      .post('/api/v1/payments/razorpay/verify')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        bookingId: String(booking._id),
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      });

    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.verified, true);
    assert.equal(verifyRes.body.data.captured, true);
    assert.equal(verifyRes.body.data.payment.status, 'CAPTURED');
    assert.equal(verifyRes.body.data.payment.method, 'RAZORPAY');
    assert.equal(verifyRes.body.data.payment.provider, 'razorpay');
    assert.equal(verifyRes.body.data.payment.razorpayPaymentId, paymentId);
    assert.equal(verifyRes.body.data.payment.razorpaySignature, undefined);

    const updatedBooking = await Booking.findById(booking._id);
    assert.equal(updatedBooking.paymentMethod, 'RAZORPAY');

    // Notifications created for Customer, Worker, and Admin
    const notifications = await Notification.find({ relatedBooking: booking._id });
    const recipientRoles = new Map([
      [String(customerA._id), false],
      [String(workerUser._id), false],
      [String(adminUser._id), false],
    ]);
    for (const n of notifications) {
      if (recipientRoles.has(String(n.user))) {
        recipientRoles.set(String(n.user), true);
      }
    }
    assert.equal(recipientRoles.get(String(customerA._id)), true);
    assert.equal(recipientRoles.get(String(workerUser._id)), true);
    assert.equal(recipientRoles.get(String(adminUser._id)), true);

    // Prevent creating another order once paid
    const reOrderRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });
    assert.equal(reOrderRes.status, 409);
  });

  it('rejects invalid checkout signature, handles authorized-not-captured state, amount tampering, and failed gateway state', async () => {
    const { booking } = await seedBooking({ finalPrice: 800 });

    const orderRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });
    const { orderId, amountPaise } = orderRes.body.data;

    // 1. Invalid HMAC signature -> 400
    const badSigRes = await request(app)
      .post('/api/v1/payments/razorpay/verify')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        bookingId: String(booking._id),
        razorpay_order_id: orderId,
        razorpay_payment_id: 'pay_invalid_sig',
        razorpay_signature: 'deadbeef0011223344',
      });
    assert.equal(badSigRes.status, 400);

    // 2. Authorized (not yet captured) -> AUTHORIZED, captured: false
    const authPaymentId = 'pay_auth_only_001';
    gatewayPaymentsById.set(authPaymentId, {
      id: authPaymentId,
      order_id: orderId,
      amount: amountPaise,
      currency: 'INR',
      status: 'authorized',
    });
    const authRes = await request(app)
      .post('/api/v1/payments/razorpay/verify')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        bookingId: String(booking._id),
        razorpay_order_id: orderId,
        razorpay_payment_id: authPaymentId,
        razorpay_signature: signCheckout(orderId, authPaymentId),
      });
    assert.equal(authRes.status, 200);
    assert.equal(authRes.body.data.verified, true);
    assert.equal(authRes.body.data.captured, false);
    assert.equal(authRes.body.data.payment.status, 'AUTHORIZED');

    // 3. Gateway payment amount mismatch -> 400
    const mismatchPayId = 'pay_tamper_amt_001';
    gatewayPaymentsById.set(mismatchPayId, {
      id: mismatchPayId,
      order_id: orderId,
      amount: 100, // tampered!
      currency: 'INR',
      status: 'captured',
    });
    const mismatchRes = await request(app)
      .post('/api/v1/payments/razorpay/verify')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        bookingId: String(booking._id),
        razorpay_order_id: orderId,
        razorpay_payment_id: mismatchPayId,
        razorpay_signature: signCheckout(orderId, mismatchPayId),
      });
    assert.equal(mismatchRes.status, 400);

    // 4. Gateway failed status -> FAILED stored + 400
    const failedPayId = 'pay_failed_001';
    gatewayPaymentsById.set(failedPayId, {
      id: failedPayId,
      order_id: orderId,
      amount: amountPaise,
      currency: 'INR',
      status: 'failed',
      error_description: 'Insufficient funds in test card',
    });
    const failedRes = await request(app)
      .post('/api/v1/payments/razorpay/verify')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        bookingId: String(booking._id),
        razorpay_order_id: orderId,
        razorpay_payment_id: failedPayId,
        razorpay_signature: signCheckout(orderId, failedPayId),
      });
    assert.equal(failedRes.status, 400);
    const persisted = await Payment.findOne({ booking: booking._id });
    assert.equal(persisted.status, 'FAILED');
    assert.match(persisted.failureReason, /Insufficient funds/i);
  });

  it('processes valid webhooks, rejects invalid signatures, and handles duplicate events idempotently', async () => {
    const { booking } = await seedBooking({ finalPrice: 1750 });

    const orderRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(booking._id) });
    const { orderId, amountPaise } = orderRes.body.data;

    const capturedPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_webhook_cap_001',
            order_id: orderId,
            amount: amountPaise,
            currency: 'INR',
            status: 'captured',
          },
        },
      },
    });

    // Invalid webhook signature -> 400
    const invalidHookRes = await request(app)
      .post('/api/v1/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'invalid_webhook_sig')
      .set('x-razorpay-event-id', 'evt_bad_001')
      .send(capturedPayload);
    assert.equal(invalidHookRes.status, 400);

    // Valid webhook -> 200 & CAPTURED
    const validSig = signWebhook(capturedPayload);
    const hookRes1 = await request(app)
      .post('/api/v1/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_cap_unique_001')
      .send(capturedPayload);
    assert.equal(hookRes1.status, 200);
    assert.equal(hookRes1.body.data.duplicate, false);

    const paymentAfterHook = await Payment.findOne({ booking: booking._id });
    assert.equal(paymentAfterHook.status, 'CAPTURED');
    assert.equal(paymentAfterHook.razorpayPaymentId, 'pay_webhook_cap_001');

    const notifCountBeforeDup = await Notification.countDocuments({ relatedBooking: booking._id });

    // Duplicate delivery of the exact same event ID -> idempotent, zero extra notifications
    const hookRes2 = await request(app)
      .post('/api/v1/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_cap_unique_001')
      .send(capturedPayload);
    assert.equal(hookRes2.status, 200);
    assert.equal(hookRes2.body.data.duplicate, true);

    const notifCountAfterDup = await Notification.countDocuments({ relatedBooking: booking._id });
    assert.equal(notifCountAfterDup, notifCountBeforeDup);

    // Webhook payment.failed scenario on a second booking
    const { booking: b2 } = await seedBooking({ finalPrice: 600 });
    const o2 = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(b2._id) });

    const failedPayload = JSON.stringify({
      event: 'payment.failed',
      payload: {
        payment: {
          entity: {
            id: 'pay_webhook_fail_002',
            order_id: o2.body.data.orderId,
            amount: o2.body.data.amountPaise,
            currency: 'INR',
            status: 'failed',
            error_description: 'Authentication timeout',
          },
        },
      },
    });
    const failHookRes = await request(app)
      .post('/api/v1/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', signWebhook(failedPayload))
      .set('x-razorpay-event-id', 'evt_fail_002')
      .send(failedPayload);
    assert.equal(failHookRes.status, 200);
    const failedDoc = await Payment.findOne({ booking: b2._id });
    assert.equal(failedDoc.status, 'FAILED');
    assert.equal(failedDoc.failureReason, 'Authentication timeout');
  });

  it('supports Cash workflow, enforces read/mutation authorization, and prevents manual override of Razorpay payments', async () => {
    // 1. Cash selection + Worker marks cash collected
    const { booking: cashBooking } = await seedBooking({ finalPrice: 550 });
    const selectCashRes = await request(app)
      .post(`/api/v1/payments/booking/${cashBooking._id}/cash`)
      .set('Authorization', `Bearer ${customerAToken}`);
    assert.equal(selectCashRes.status, 200);
    assert.equal(selectCashRes.body.data.method, 'CASH');
    assert.equal(selectCashRes.body.data.provider, 'manual');
    assert.equal(selectCashRes.body.data.status, 'PENDING');

    // Customer cannot mark their own cash as collected (403)
    const custCollectAttempt = await request(app)
      .patch(`/api/v1/payments/${selectCashRes.body.data._id}/cash-collected`)
      .set('Authorization', `Bearer ${customerAToken}`);
    assert.equal(custCollectAttempt.status, 403);

    // Assigned worker can mark cash collected -> RECORDED
    const workerCollectRes = await request(app)
      .patch(`/api/v1/payments/${selectCashRes.body.data._id}/cash-collected`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(workerCollectRes.status, 200);
    assert.equal(workerCollectRes.body.data.status, 'RECORDED');

    // 2. Razorpay order cannot be overridden manually as cash collected
    const { booking: rzpBooking } = await seedBooking({ finalPrice: 950 });
    const orderRes = await request(app)
      .post('/api/v1/payments/razorpay/order')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ bookingId: String(rzpBooking._id) });

    const overrideAttempt = await request(app)
      .patch(`/api/v1/payments/${orderRes.body.data.paymentId}/cash-collected`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(overrideAttempt.status, 400);

    // 3. Unauthorized customer cannot read another customer's payment
    const unauthRead = await request(app)
      .get(`/api/v1/payments/booking/${cashBooking._id}`)
      .set('Authorization', `Bearer ${customerBToken}`);
    assert.equal(unauthRead.status, 403);

    // 4. Admin can list payments with filters
    const adminListRes = await request(app)
      .get('/api/v1/admin/payments?method=CASH')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminListRes.status, 200);
    assert.ok(adminListRes.body.data.length >= 1);
    assert.equal(adminListRes.body.data[0].razorpaySignature, undefined);
  });

  it('blocks live Razorpay keys/modes via test-mode safety guard', async () => {
    const { booking } = await seedBooking({ finalPrice: 400 });
    resetRazorpayProviderOverride();

    const prevKey = process.env.RAZORPAY_KEY_ID;
    const prevSecret = process.env.RAZORPAY_KEY_SECRET;
    const prevMode = process.env.RAZORPAY_MODE;
    try {
      process.env.RAZORPAY_KEY_ID = 'rzp_live_blockedExampleKey';
      process.env.RAZORPAY_KEY_SECRET = 'dummy_secret';
      process.env.RAZORPAY_MODE = 'test';

      const res = await request(app)
        .post('/api/v1/payments/razorpay/order')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ bookingId: String(booking._id) });

      assert.equal(res.status, 403);
    } finally {
      if (prevKey === undefined) delete process.env.RAZORPAY_KEY_ID;
      else process.env.RAZORPAY_KEY_ID = prevKey;
      if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
      else process.env.RAZORPAY_KEY_SECRET = prevSecret;
      if (prevMode === undefined) delete process.env.RAZORPAY_MODE;
      else process.env.RAZORPAY_MODE = prevMode;
    }
  });
});
