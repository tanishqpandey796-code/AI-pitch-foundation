import { Booking } from '../models/Booking.js';
import { Payment } from '../models/Payment.js';
import { WebhookEvent } from '../models/WebhookEvent.js';
import {
  BOOKING_STATUS,
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUS,
} from '../constants/bookingStatus.js';
import { USER_ROLES } from '../constants/userRoles.js';
import { ApiError } from '../utils/ApiError.js';
import {
  createAndEmitNotification,
  notifyActiveAdmins,
} from './notificationService.js';
import {
  createGatewayOrder,
  fetchGatewayPayment,
  getRazorpayConfig,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from './razorpayClient.js';

const ALREADY_PAID_STATUSES = [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.RECORDED];

export function convertInrToPaise(inrAmount) {
  const numeric = Number(inrAmount);
  if (Number.isNaN(numeric) || numeric < 0) {
    throw new ApiError(400, 'Invalid booking payment amount');
  }
  return Math.round(numeric * 100);
}

export function serializeSafePayment(doc) {
  if (!doc) return null;
  const raw = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
  delete raw.razorpaySignature;
  return {
    ...raw,
    paidAt: raw.paymentDate || null,
  };
}

async function emitCapturedPaymentNotifications({ payment, bookingCode }) {
  const code = bookingCode || String(payment.booking);
  const amountLabel = `Rs. ${Number(payment.amount || 0).toLocaleString()}`;

  await Promise.all([
    createAndEmitNotification({
      userId: payment.customer,
      title: `Payment Successful (${code})`,
      message: `Your online payment of ${amountLabel} has been verified and captured.`,
      type: 'booking',
      relatedBooking: payment.booking,
    }),
    createAndEmitNotification({
      userId: payment.worker,
      title: `Payment Received (${code})`,
      message: `Customer completed online payment of ${amountLabel} via Razorpay.`,
      type: 'booking',
      relatedBooking: payment.booking,
    }),
    notifyActiveAdmins({
      title: `Payment Captured (${code})`,
      message: `Razorpay payment of ${amountLabel} captured (Ref: ${payment.razorpayPaymentId || payment.transactionRef}).`,
      type: 'booking',
      relatedBooking: payment.booking,
    }),
  ]);
}

async function emitFailedPaymentNotifications({ payment, bookingCode, reason }) {
  const code = bookingCode || String(payment.booking);
  await Promise.all([
    createAndEmitNotification({
      userId: payment.customer,
      title: `Payment Failed (${code})`,
      message: reason || 'Your online payment failed. You may retry or choose Cash.',
      type: 'booking',
      relatedBooking: payment.booking,
    }),
    notifyActiveAdmins({
      title: `Payment Failed (${code})`,
      message: `Online payment attempt failed for booking ${code}: ${reason || 'Gateway failure'}.`,
      type: 'booking',
      relatedBooking: payment.booking,
    }),
  ]);
}

export async function createRazorpayOrderForBooking(bookingId, customerUser) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (String(booking.customer) !== String(customerUser._id)) {
    throw new ApiError(403, 'You can only initiate payments for your own bookings');
  }

  if (booking.status !== BOOKING_STATUS.COMPLETED) {
    throw new ApiError(
      400,
      'Online payment is only available after the service booking is COMPLETED'
    );
  }

  if (booking.finalPrice === null || booking.finalPrice === undefined || booking.finalPrice <= 0) {
    throw new ApiError(
      400,
      'Booking must have a positive final service price before payment'
    );
  }

  const amountInr = Number(booking.finalPrice);
  const amountPaise = convertInrToPaise(amountInr);
  if (amountPaise < 100) {
    throw new ApiError(400, 'Minimum payable Razorpay amount is Rs. 1.00 (100 paise)');
  }

  let payment = await Payment.findOne({ booking: booking._id });
  if (payment && ALREADY_PAID_STATUSES.includes(payment.status)) {
    throw new ApiError(409, 'Payment has already been completed for this booking');
  }

  const config = getRazorpayConfig();

  // Reuse existing active CREATED Razorpay order for the exact same amount to prevent duplicates
  if (
    payment &&
    payment.provider === PAYMENT_PROVIDERS.RAZORPAY &&
    payment.razorpayOrderId &&
    payment.status === PAYMENT_STATUS.CREATED &&
    payment.amountPaise === amountPaise
  ) {
    return {
      keyId: config.keyId,
      orderId: payment.razorpayOrderId,
      amount: payment.amount,
      amountPaise: payment.amountPaise,
      currency: payment.currency || 'INR',
      bookingId: String(booking._id),
      bookingCode: booking.bookingCode,
      paymentId: String(payment._id),
      mode: config.mode,
    };
  }

  const gatewayOrder = await createGatewayOrder({
    amountPaise,
    currency: 'INR',
    receipt: booking.bookingCode,
    notes: {
      bookingId: String(booking._id),
      bookingCode: booking.bookingCode,
      customerId: String(customerUser._id),
    },
  });

  if (!gatewayOrder?.id) {
    throw new ApiError(502, 'Razorpay failed to return a valid order ID');
  }

  if (gatewayOrder.amount !== undefined && Number(gatewayOrder.amount) !== amountPaise) {
    throw new ApiError(502, 'Gateway order amount mismatch detected');
  }

  payment = await Payment.findOneAndUpdate(
    { booking: booking._id },
    {
      $set: {
        customer: booking.customer,
        worker: booking.worker,
        amount: amountInr,
        amountPaise,
        currency: 'INR',
        method: PAYMENT_METHODS.RAZORPAY,
        provider: PAYMENT_PROVIDERS.RAZORPAY,
        razorpayOrderId: gatewayOrder.id,
        razorpayPaymentId: '',
        status: PAYMENT_STATUS.CREATED,
        failureReason: '',
      },
    },
    { upsert: true, new: true }
  );

  return {
    keyId: config.keyId,
    orderId: gatewayOrder.id,
    amount: amountInr,
    amountPaise,
    currency: 'INR',
    bookingId: String(booking._id),
    bookingCode: booking.bookingCode,
    paymentId: String(payment._id),
    mode: config.mode,
  };
}

export async function verifyRazorpayCheckoutPayment(payload, customerUser) {
  const {
    bookingId,
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = payload;

  const payment = await Payment.findOne({
    booking: bookingId,
    razorpayOrderId: orderId,
  });

  if (!payment) {
    throw new ApiError(404, 'Matching Razorpay payment order not found for booking');
  }

  if (String(payment.customer) !== String(customerUser._id)) {
    throw new ApiError(403, 'You are not authorized to verify this payment');
  }

  if (payment.status === PAYMENT_STATUS.CAPTURED) {
    if (payment.razorpayPaymentId === paymentId) {
      return {
        verified: true,
        captured: true,
        payment: serializeSafePayment(payment),
      };
    }
    throw new ApiError(409, 'Booking payment has already been captured');
  }

  const isValidSignature = verifyCheckoutSignature({
    razorpayOrderId: orderId,
    razorpayPaymentId: paymentId,
    razorpaySignature: signature,
  });

  if (!isValidSignature) {
    throw new ApiError(400, 'Invalid Razorpay payment signature');
  }

  const gatewayPayment = await fetchGatewayPayment(paymentId);
  if (!gatewayPayment) {
    throw new ApiError(502, 'Unable to fetch payment details from Razorpay');
  }

  if (gatewayPayment.order_id && gatewayPayment.order_id !== payment.razorpayOrderId) {
    throw new ApiError(400, 'Razorpay payment does not belong to this booking order');
  }

  if (Number(gatewayPayment.amount) !== payment.amountPaise) {
    throw new ApiError(400, 'Payment amount mismatch detected');
  }

  if (String(gatewayPayment.currency || '').toUpperCase() !== 'INR') {
    throw new ApiError(400, 'Payment currency mismatch detected');
  }

  const booking = await Booking.findById(bookingId).select('bookingCode');

  if (gatewayPayment.status === 'failed') {
    const reason =
      gatewayPayment.error_description || 'Payment failed during gateway verification';
    const failedDoc = await Payment.findByIdAndUpdate(
      payment._id,
      {
        $set: {
          razorpayPaymentId: paymentId,
          razorpaySignature: signature,
          status: PAYMENT_STATUS.FAILED,
          failureReason: reason,
        },
      },
      { new: true }
    );
    await emitFailedPaymentNotifications({
      payment: failedDoc,
      bookingCode: booking?.bookingCode,
      reason,
    });
    throw new ApiError(400, reason);
  }

  if (gatewayPayment.status === 'authorized') {
    const authDoc = await Payment.findByIdAndUpdate(
      payment._id,
      {
        $set: {
          razorpayPaymentId: paymentId,
          razorpaySignature: signature,
          status: PAYMENT_STATUS.AUTHORIZED,
        },
      },
      { new: true }
    );
    return {
      verified: true,
      captured: false,
      payment: serializeSafePayment(authDoc),
    };
  }

  if (gatewayPayment.status !== 'captured') {
    throw new ApiError(
      400,
      `Payment is not captured yet (current status: ${gatewayPayment.status})`
    );
  }

  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $ne: PAYMENT_STATUS.CAPTURED } },
    {
      $set: {
        method: PAYMENT_METHODS.RAZORPAY,
        provider: PAYMENT_PROVIDERS.RAZORPAY,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        transactionRef: paymentId,
        status: PAYMENT_STATUS.CAPTURED,
        paymentDate: new Date(),
        failureReason: '',
      },
    },
    { new: true }
  );

  await Booking.findByIdAndUpdate(bookingId, {
    $set: { paymentMethod: PAYMENT_METHODS.RAZORPAY },
  });

  if (updated) {
    await emitCapturedPaymentNotifications({
      payment: updated,
      bookingCode: booking?.bookingCode,
    });
  }

  const finalDoc = updated || (await Payment.findById(payment._id));
  return {
    verified: true,
    captured: true,
    payment: serializeSafePayment(finalDoc),
  };
}

export async function processRazorpayWebhook({ rawBodyBuffer, signatureHeader, headerEventId }) {
  if (!Buffer.isBuffer(rawBodyBuffer) || rawBodyBuffer.length === 0) {
    throw new ApiError(400, 'Missing raw webhook payload');
  }

  const validSig = verifyWebhookSignature(rawBodyBuffer, signatureHeader);
  if (!validSig) {
    throw new ApiError(400, 'Invalid Razorpay webhook signature');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawBodyBuffer.toString('utf8'));
  } catch {
    throw new ApiError(400, 'Malformed webhook JSON payload');
  }

  const eventType = parsed?.event;
  if (!eventType || typeof eventType !== 'string' || !parsed?.payload) {
    throw new ApiError(400, 'Invalid webhook payload structure');
  }

  const paymentEntity = parsed.payload?.payment?.entity || null;
  const orderEntity = parsed.payload?.order?.entity || null;
  const refundEntity = parsed.payload?.refund?.entity || null;

  const orderId =
    paymentEntity?.order_id ||
    orderEntity?.id ||
    '';
  const paymentId =
    paymentEntity?.id ||
    refundEntity?.payment_id ||
    '';

  const eventId =
    String(headerEventId || '').trim() ||
    `${eventType}:${paymentId || orderId}:${parsed.created_at || ''}`;

  try {
    await WebhookEvent.create({
      eventId,
      provider: 'razorpay',
      eventType,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return {
        processed: false,
        duplicate: true,
        eventId,
        eventType,
      };
    }
    throw err;
  }

  if (!orderId && !paymentId) {
    return { processed: true, duplicate: false, eventId, eventType };
  }

  const payment = await Payment.findOne(
    orderId ? { razorpayOrderId: orderId } : { razorpayPaymentId: paymentId }
  );

  if (!payment) {
    return { processed: true, duplicate: false, eventId, eventType, unmatched: true };
  }

  const booking = await Booking.findById(payment.booking).select('bookingCode');

  if (eventType === 'payment.authorized') {
    if (
      ![PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.REFUNDED].includes(
        payment.status
      )
    ) {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          status: PAYMENT_STATUS.AUTHORIZED,
          ...(paymentId ? { razorpayPaymentId: paymentId } : {}),
        },
      });
    }
  } else if (eventType === 'payment.captured' || eventType === 'order.paid') {
    const gatewayAmount = paymentEntity?.amount ?? orderEntity?.amount_paid;
    const gatewayCurrency = String(
      paymentEntity?.currency || orderEntity?.currency || 'INR'
    ).toUpperCase();

    if (
      gatewayAmount !== undefined &&
      Number(gatewayAmount) !== payment.amountPaise
    ) {
      throw new ApiError(400, 'Webhook amount mismatch against saved order');
    }
    if (gatewayCurrency !== 'INR') {
      throw new ApiError(400, 'Webhook currency mismatch against INR');
    }

    const updated = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $ne: PAYMENT_STATUS.CAPTURED } },
      {
        $set: {
          method: PAYMENT_METHODS.RAZORPAY,
          provider: PAYMENT_PROVIDERS.RAZORPAY,
          ...(paymentId ? { razorpayPaymentId: paymentId, transactionRef: paymentId } : {}),
          status: PAYMENT_STATUS.CAPTURED,
          paymentDate: new Date(),
          failureReason: '',
        },
      },
      { new: true }
    );

    await Booking.findByIdAndUpdate(payment.booking, {
      $set: { paymentMethod: PAYMENT_METHODS.RAZORPAY },
    });

    if (updated) {
      await emitCapturedPaymentNotifications({
        payment: updated,
        bookingCode: booking?.bookingCode,
      });
    }
  } else if (eventType === 'payment.failed') {
    if (!ALREADY_PAID_STATUSES.includes(payment.status)) {
      const reason =
        paymentEntity?.error_description || 'Payment failed via Razorpay webhook';
      const failedDoc = await Payment.findByIdAndUpdate(
        payment._id,
        {
          $set: {
            ...(paymentId ? { razorpayPaymentId: paymentId } : {}),
            status: PAYMENT_STATUS.FAILED,
            failureReason: reason,
          },
        },
        { new: true }
      );
      if (failedDoc) {
        await emitFailedPaymentNotifications({
          payment: failedDoc,
          bookingCode: booking?.bookingCode,
          reason,
        });
      }
    }
  } else if (
    eventType === 'refund.processed' ||
    eventType === 'payment.refunded'
  ) {
    if (payment.status === PAYMENT_STATUS.CAPTURED) {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: { status: PAYMENT_STATUS.REFUNDED },
      });
    }
  }

  return {
    processed: true,
    duplicate: false,
    eventId,
    eventType,
  };
}

export async function selectCashPaymentForBooking(bookingId, customerUser) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(booking.customer) !== String(customerUser._id)) {
    throw new ApiError(403, 'You can only update payment method for your own booking');
  }
  if (booking.status !== BOOKING_STATUS.COMPLETED) {
    throw new ApiError(400, 'Final payment selection requires a COMPLETED booking');
  }

  const existing = await Payment.findOne({ booking: booking._id });
  if (existing && ALREADY_PAID_STATUSES.includes(existing.status)) {
    throw new ApiError(409, 'Payment has already been completed for this booking');
  }

  const amount = Number(booking.finalPrice ?? booking.estimatedPrice ?? 0);
  const updated = await Payment.findOneAndUpdate(
    { booking: booking._id },
    {
      $set: {
        customer: booking.customer,
        worker: booking.worker,
        amount,
        amountPaise: convertInrToPaise(amount),
        currency: 'INR',
        method: PAYMENT_METHODS.CASH,
        provider: PAYMENT_PROVIDERS.MANUAL,
        status: PAYMENT_STATUS.PENDING,
        failureReason: '',
      },
    },
    { upsert: true, new: true }
  );

  await Booking.findByIdAndUpdate(booking._id, {
    $set: { paymentMethod: PAYMENT_METHODS.CASH },
  });

  return serializeSafePayment(updated);
}

export async function markCashPaymentCollected(paymentId, actorUser) {
  const payment = await Payment.findById(paymentId);
  if (!payment) {
    throw new ApiError(404, 'Payment record not found');
  }

  const isOwner =
    actorUser.role === USER_ROLES.ADMIN ||
    (actorUser.role === USER_ROLES.WORKER &&
      String(payment.worker) === String(actorUser._id));

  if (!isOwner) {
    throw new ApiError(403, 'You are not authorized to confirm cash collection');
  }

  if (
    payment.provider === PAYMENT_PROVIDERS.RAZORPAY ||
    payment.method === PAYMENT_METHODS.RAZORPAY
  ) {
    throw new ApiError(
      400,
      'Razorpay online payments cannot be manually marked as collected'
    );
  }

  if (ALREADY_PAID_STATUSES.includes(payment.status)) {
    return serializeSafePayment(payment);
  }

  const booking = await Booking.findById(payment.booking).select('bookingCode status');
  if (!booking || booking.status !== BOOKING_STATUS.COMPLETED) {
    throw new ApiError(400, 'Cash collection can only be confirmed for COMPLETED bookings');
  }

  const updated = await Payment.findByIdAndUpdate(
    payment._id,
    {
      $set: {
        status: PAYMENT_STATUS.RECORDED,
        paymentDate: new Date(),
        transactionRef: payment.transactionRef || `CASH-${booking.bookingCode}`,
      },
    },
    { new: true }
  );

  await createAndEmitNotification({
    userId: updated.customer,
    title: `Cash Payment Confirmed (${booking.bookingCode})`,
    message: `Cash payment of Rs. ${Number(updated.amount || 0).toLocaleString()} has been acknowledged.`,
    type: 'booking',
    relatedBooking: updated.booking,
  });

  return serializeSafePayment(updated);
}

function assertPaymentAccess(payment, actorUser) {
  const actorId = String(actorUser._id);
  const allowed =
    actorUser.role === USER_ROLES.ADMIN ||
    String(payment.customer?._id || payment.customer) === actorId ||
    String(payment.worker?._id || payment.worker) === actorId;

  if (!allowed) {
    throw new ApiError(403, 'You are not authorized to view this payment');
  }
}

export async function getPaymentByBookingId(bookingId, actorUser) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const actorId = String(actorUser._id);
  const allowed =
    actorUser.role === USER_ROLES.ADMIN ||
    String(booking.customer) === actorId ||
    String(booking.worker) === actorId;

  if (!allowed) {
    throw new ApiError(403, 'You are not authorized to view this booking payment');
  }

  const payment = await Payment.findOne({ booking: booking._id })
    .populate('booking', 'bookingCode serviceTitle status finalPrice estimatedPrice paymentMethod')
    .populate('customer', 'name email phone')
    .populate('worker', 'name email phone');

  return serializeSafePayment(payment);
}

export async function getPaymentById(paymentId, actorUser) {
  const payment = await Payment.findById(paymentId)
    .populate('booking', 'bookingCode serviceTitle status finalPrice estimatedPrice paymentMethod')
    .populate('customer', 'name email phone')
    .populate('worker', 'name email phone');

  if (!payment) {
    throw new ApiError(404, 'Payment record not found');
  }

  assertPaymentAccess(payment, actorUser);
  return serializeSafePayment(payment);
}

export async function listAdminPayments(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.method) filter.method = query.method;
  if (query.provider) filter.provider = query.provider;

  if (query.search) {
    const regex = new RegExp(String(query.search).trim(), 'i');
    const matchingBookings = await Booking.find({
      $or: [{ bookingCode: regex }, { serviceTitle: regex }],
    }).select('_id');
    const bookingIds = matchingBookings.map((b) => b._id);

    filter.$or = [
      { razorpayOrderId: regex },
      { razorpayPaymentId: regex },
      { transactionRef: regex },
      ...(bookingIds.length > 0 ? [{ booking: { $in: bookingIds } }] : []),
    ];
  }

  const [items, total] = await Promise.all([
    Payment.find(filter)
      .populate('booking', 'bookingCode serviceTitle status scheduledDate finalPrice')
      .populate('customer', 'name email phone')
      .populate('worker', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);

  return {
    items: items.map(serializeSafePayment),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function attachPaymentsToBookings(bookingDocs) {
  if (!Array.isArray(bookingDocs) || bookingDocs.length === 0) {
    return bookingDocs;
  }

  const bookingIds = bookingDocs.map((b) => b._id);
  const payments = await Payment.find({ booking: { $in: bookingIds } });
  const map = new Map(
    payments.map((p) => [String(p.booking), serializeSafePayment(p)])
  );

  return bookingDocs.map((doc) => {
    const plain = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
    plain.payment = map.get(String(plain._id)) || null;
    return plain;
  });
}
