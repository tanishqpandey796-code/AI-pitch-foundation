import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let providerOverride = null;

/**
 * Allows automated tests in NODE_ENV=test to inject a deterministic
 * Razorpay provider mock without writing fake credentials to .env.
 */
export function setRazorpayProviderOverride(mockProvider) {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('Provider override is restricted to automated test environments');
  }
  providerOverride = mockProvider;
}

export function resetRazorpayProviderOverride() {
  providerOverride = null;
}

export function getRazorpayConfig({ allowTestOverride = true } = {}) {
  if (allowTestOverride && providerOverride?.config) {
    return providerOverride.config;
  }

  const keyId = process.env.RAZORPAY_KEY_ID ?? env.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? env.razorpayKeySecret;
  const webhookSecret =
    process.env.RAZORPAY_WEBHOOK_SECRET ?? env.razorpayWebhookSecret;
  const mode = process.env.RAZORPAY_MODE ?? env.razorpayMode ?? 'test';

  return { keyId, keySecret, webhookSecret, mode };
}

function assertTestModeSafety(config) {
  if (config.mode !== 'test' || String(config.keyId || '').startsWith('rzp_live_')) {
    throw new ApiError(
      403,
      'Live Razorpay payments are disabled. Only Razorpay test mode is permitted.'
    );
  }
}

function getSdkClient() {
  if (providerOverride) {
    return providerOverride;
  }

  const config = getRazorpayConfig({ allowTestOverride: false });
  assertTestModeSafety(config);

  if (!config.keyId || !config.keySecret) {
    throw new ApiError(
      503,
      'Razorpay test credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.'
    );
  }

  const sdk = new Razorpay({
    key_id: config.keyId,
    key_secret: config.keySecret,
  });

  return {
    config,
    createOrder: (params) => sdk.orders.create(params),
    fetchPayment: (paymentId) => sdk.payments.fetch(paymentId),
  };
}

export async function createGatewayOrder({ amountPaise, currency, receipt, notes }) {
  const client = getSdkClient();
  return client.createOrder({
    amount: amountPaise,
    currency,
    receipt,
    notes,
  });
}

export async function fetchGatewayPayment(razorpayPaymentId) {
  const client = getSdkClient();
  return client.fetchPayment(razorpayPaymentId);
}

export function verifyHmacSha256Hex(payload, expectedHexSignature, secret) {
  if (!secret || !expectedHexSignature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(String(expectedHexSignature), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifyCheckoutSignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const config = getRazorpayConfig();
  assertTestModeSafety(config);
  if (!config.keySecret) {
    throw new ApiError(503, 'Razorpay key secret is not configured');
  }

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  return verifyHmacSha256Hex(body, razorpaySignature, config.keySecret);
}

export function verifyWebhookSignature(rawBodyBuffer, signatureHeader) {
  const config = getRazorpayConfig();
  if (!config.webhookSecret) {
    throw new ApiError(503, 'Razorpay webhook secret is not configured');
  }
  if (!rawBodyBuffer || !Buffer.isBuffer(rawBodyBuffer)) {
    return false;
  }
  return verifyHmacSha256Hex(
    rawBodyBuffer,
    signatureHeader,
    config.webhookSecret
  );
}
