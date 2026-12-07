import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { BookingSlotReservation } from '../models/BookingSlotReservation.js';
import { Category } from '../models/Category.js';
import { WorkerProfile } from '../models/WorkerProfile.js';
import { Address } from '../models/Address.js';
import { Payment } from '../models/Payment.js';
import {
  createAndEmitNotification,
  notifyActiveAdmins,
} from './notificationService.js';
import { ensureConversationForBooking } from './chatService.js';
import {
  ACTIVE_BOOKING_STATUSES,
  ALLOWED_BOOKING_TRANSITIONS,
  BOOKING_STATUS,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUS,
} from '../constants/bookingStatus.js';
import { attachPaymentsToBookings } from './paymentService.js';
import {
  ACCOUNT_STATUSES,
  USER_ROLES,
  VERIFICATION_STATUSES,
} from '../constants/userRoles.js';
import { ApiError } from '../utils/ApiError.js';

export function assertValidBookingTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_BOOKING_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid booking transition from ${currentStatus} to ${nextStatus}`
    );
  }
}

export async function createBookingRequest(customerUser, payload) {
  const category = await Category.findById(payload.categoryId);
  if (!category || !category.isActive) {
    throw new ApiError(404, 'Active service category not found');
  }

  const workerProfile = await WorkerProfile.findOne({
    $or: [{ _id: payload.workerId }, { user: payload.workerId }],
  }).populate('user', 'name accountStatus');

  if (!workerProfile || !workerProfile.user) {
    throw new ApiError(404, 'Selected worker not found');
  }

  if (String(workerProfile.user._id) === String(customerUser._id)) {
    throw new ApiError(400, 'You cannot create a booking with yourself');
  }

  if (
    workerProfile.user.accountStatus !== ACCOUNT_STATUSES.ACTIVE ||
    workerProfile.verificationStatus !== VERIFICATION_STATUSES.VERIFIED
  ) {
    throw new ApiError(
      400,
      'Selected worker is not currently verified and active'
    );
  }

  if (!workerProfile.isAvailable) {
    throw new ApiError(
      400,
      'Selected worker is currently unavailable for new requests'
    );
  }

  if (payload.addressId) {
    const ownedAddress = await Address.findOne({
      _id: payload.addressId,
      user: customerUser._id,
    });
    if (!ownedAddress) {
      throw new ApiError(404, 'Referenced address not found for customer');
    }
  }

  const overlapping = await Booking.findOne({
    worker: workerProfile.user._id,
    scheduledDate: payload.scheduledDate,
    timeSlot: payload.timeSlot,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  });

  if (overlapping) {
    throw new ApiError(
      409,
      'This worker already has an active booking in the requested time slot'
    );
  }

  const booking = await Booking.create({
    customer: customerUser._id,
    worker: workerProfile.user._id,
    workerProfile: workerProfile._id,
    category: category._id,
    address: payload.addressId || null,
    serviceAddress: payload.serviceAddress,
    serviceTitle: payload.serviceTitle,
    description: payload.description || '',
    scheduledDate: payload.scheduledDate,
    timeSlot: payload.timeSlot,
    estimatedPrice: workerProfile.startingPrice,
    paymentMethod: payload.paymentMethod,
    status: BOOKING_STATUS.PENDING,
    statusHistory: [
      {
        status: BOOKING_STATUS.PENDING,
        changedBy: customerUser._id,
        role: customerUser.role,
        reason: 'Booking request submitted by customer',
      },
    ],
  });

  await Payment.create({
    booking: booking._id,
    customer: customerUser._id,
    worker: workerProfile.user._id,
    amount: booking.estimatedPrice,
    amountPaise: Math.round(Number(booking.estimatedPrice || 0) * 100),
    currency: 'INR',
    method: booking.paymentMethod,
    provider: PAYMENT_PROVIDERS.MANUAL,
    status: PAYMENT_STATUS.PENDING,
  });

  await createAndEmitNotification({
    userId: workerProfile.user._id,
    title: `New Booking Request (${booking.bookingCode})`,
    message: `${customerUser.name} requested ${booking.serviceTitle} on ${booking.scheduledDate}.`,
    type: 'booking',
    relatedBooking: booking._id,
  });

  return booking;
}

export async function listUserBookings(user, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (user.role === USER_ROLES.CUSTOMER) {
    filter.customer = user._id;
  } else if (user.role === USER_ROLES.WORKER) {
    filter.worker = user._id;
  }

  if (query.status) {
    filter.status = query.status;
  }
  if (query.scheduledDate) {
    filter.scheduledDate = query.scheduledDate;
  }

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name phone avatarUrl')
      .populate('worker', 'name phone avatarUrl')
      .populate('category', 'name slug iconKey')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  const enrichedItems =
    mongoose.connection.readyState === 1
      ? await attachPaymentsToBookings(items)
      : items;

  return {
    items: enrichedItems,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getBookingByIdForActor(bookingId, actorUser) {
  const booking = await Booking.findById(bookingId)
    .populate('customer', 'name email phone avatarUrl')
    .populate('worker', 'name email phone avatarUrl')
    .populate('workerProfile', 'profession rating startingPrice')
    .populate('category', 'name slug iconKey');

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isOwner =
    String(booking.customer._id) === String(actorUser._id) ||
    String(booking.worker._id) === String(actorUser._id) ||
    actorUser.role === USER_ROLES.ADMIN;

  if (!isOwner) {
    throw new ApiError(403, 'You are not authorized to view this booking');
  }

  if (mongoose.connection.readyState === 1) {
    const [enriched] = await attachPaymentsToBookings([booking]);
    return enriched;
  }

  return booking;
}

export async function listWorkerPendingRequests(workerUser) {
  return Booking.find({
    worker: workerUser._id,
    status: BOOKING_STATUS.PENDING,
  })
    .populate('customer', 'name phone avatarUrl')
    .populate('category', 'name slug iconKey')
    .sort({ createdAt: -1 });
}

export async function acceptWorkerBooking(bookingId, workerUser) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(existing.worker) !== String(workerUser._id)) {
    throw new ApiError(403, 'Only the assigned worker can accept this request');
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.ACCEPTED);

  let reservationCreated = false;
  try {
    await BookingSlotReservation.create({
      worker: workerUser._id,
      booking: existing._id,
      scheduledDate: existing.scheduledDate,
      timeSlot: existing.timeSlot,
    });
    reservationCreated = true;
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(
        409,
        'Cannot accept because you already have an accepted/confirmed booking in this time slot'
      );
    }
    throw err;
  }

  let updated;
  try {
    updated = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        worker: workerUser._id,
        status: BOOKING_STATUS.PENDING,
      },
      {
        $set: { status: BOOKING_STATUS.ACCEPTED },
        $push: {
          statusHistory: {
            status: BOOKING_STATUS.ACCEPTED,
            changedBy: workerUser._id,
            role: workerUser.role,
            reason: 'Worker accepted booking request',
          },
        },
      },
      { new: true }
    );
  } catch (err) {
    if (reservationCreated) {
      await BookingSlotReservation.deleteOne({ booking: existing._id });
    }
    throw err;
  }

  if (!updated) {
    if (reservationCreated) {
      await BookingSlotReservation.deleteOne({ booking: existing._id });
    }
    throw new ApiError(
      409,
      'Booking status changed concurrently; refresh and try again'
    );
  }

  if (mongoose.connection.readyState === 1) {
    await ensureConversationForBooking(updated);
  }

  await createAndEmitNotification({
    userId: updated.customer,
    title: `Booking Accepted (${updated.bookingCode})`,
    message: `${workerUser.name} accepted ${updated.serviceTitle}. Please confirm to lock your appointment.`,
    type: 'booking',
    relatedBooking: updated._id,
  });

  return updated;
}

export async function confirmBookingByCustomer(bookingId, customerUser) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(existing.customer) !== String(customerUser._id)) {
    throw new ApiError(
      403,
      'Only the booking customer can confirm an accepted booking'
    );
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.CONFIRMED);

  const updated = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      customer: customerUser._id,
      status: BOOKING_STATUS.ACCEPTED,
    },
    {
      $set: { status: BOOKING_STATUS.CONFIRMED },
      $push: {
        statusHistory: {
          status: BOOKING_STATUS.CONFIRMED,
          changedBy: customerUser._id,
          role: customerUser.role,
          reason: 'Customer confirmed accepted booking',
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(
      409,
      'Booking must be in ACCEPTED state before confirming'
    );
  }

  await createAndEmitNotification({
    userId: updated.worker,
    title: `Booking Confirmed (${updated.bookingCode})`,
    message: `${customerUser.name} confirmed ${updated.serviceTitle} on ${updated.scheduledDate}.`,
    type: 'booking',
    relatedBooking: updated._id,
  });

  return updated;
}

export async function rejectWorkerBooking(bookingId, workerUser, reason) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(existing.worker) !== String(workerUser._id)) {
    throw new ApiError(403, 'Only the assigned worker can reject this request');
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.REJECTED);

  const updated = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      worker: workerUser._id,
      status: BOOKING_STATUS.PENDING,
    },
    {
      $set: {
        status: BOOKING_STATUS.REJECTED,
        rejectionReason: reason,
      },
      $push: {
        statusHistory: {
          status: BOOKING_STATUS.REJECTED,
          changedBy: workerUser._id,
          role: workerUser.role,
          reason,
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(409, 'Booking could not be rejected in its current state');
  }

  await BookingSlotReservation.deleteOne({ booking: updated._id });

  await Payment.findOneAndUpdate(
    { booking: updated._id },
    { $set: { status: PAYMENT_STATUS.CANCELLED } }
  );

  await createAndEmitNotification({
    userId: updated.customer,
    title: `Booking Rejected (${updated.bookingCode})`,
    message: `${workerUser.name} rejected ${updated.serviceTitle}: ${reason}`,
    type: 'booking',
    relatedBooking: updated._id,
  });

  return updated;
}

export async function startWorkerBooking(bookingId, workerUser) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(existing.worker) !== String(workerUser._id)) {
    throw new ApiError(403, 'Only the assigned worker can start this booking');
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.IN_PROGRESS);

  const updated = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      worker: workerUser._id,
      status: BOOKING_STATUS.CONFIRMED,
    },
    {
      $set: { status: BOOKING_STATUS.IN_PROGRESS },
      $push: {
        statusHistory: {
          status: BOOKING_STATUS.IN_PROGRESS,
          changedBy: workerUser._id,
          role: workerUser.role,
          reason: 'Worker started the service',
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(409, 'Booking must be CONFIRMED before starting');
  }

  await createAndEmitNotification({
    userId: updated.customer,
    title: `Service Started (${updated.bookingCode})`,
    message: `${workerUser.name} marked ${updated.serviceTitle} as In Progress.`,
    type: 'booking',
    relatedBooking: updated._id,
  });

  return updated;
}

export async function completeWorkerBooking(bookingId, workerUser, payload = {}) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }
  if (String(existing.worker) !== String(workerUser._id)) {
    throw new ApiError(403, 'Only the assigned worker can complete this booking');
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.COMPLETED);

  const finalAmount =
    payload.finalPrice !== undefined ? payload.finalPrice : existing.estimatedPrice;
  const method = payload.paymentMethod || existing.paymentMethod;

  const runCompletion = async (session = null) => {
    const opts = session ? { new: true, session } : { new: true };

    const updated = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        worker: workerUser._id,
        status: BOOKING_STATUS.IN_PROGRESS,
      },
      {
        $set: {
          status: BOOKING_STATUS.COMPLETED,
          finalPrice: finalAmount,
          paymentMethod: method,
        },
        $push: {
          statusHistory: {
            status: BOOKING_STATUS.COMPLETED,
            changedBy: workerUser._id,
            role: workerUser.role,
            reason: 'Service marked completed',
          },
        },
      },
      opts
    );

    if (!updated) {
      throw new ApiError(409, 'Booking must be IN_PROGRESS before completing');
    }

    const existingPayment = await Payment.findOne({ booking: updated._id });
    const hasExplicitManualRef = Boolean(payload.transactionRef);
    const keepAlreadyPaid =
      existingPayment &&
      [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.RECORDED].includes(
        existingPayment.status
      );

    await Payment.findOneAndUpdate(
      { booking: updated._id },
      {
        $set: {
          customer: updated.customer,
          worker: updated.worker,
          amount: finalAmount,
          amountPaise: Math.round(Number(finalAmount || 0) * 100),
          currency: 'INR',
          ...(keepAlreadyPaid
            ? {}
            : {
                method,
                provider: PAYMENT_PROVIDERS.MANUAL,
                status: hasExplicitManualRef
                  ? PAYMENT_STATUS.RECORDED
                  : PAYMENT_STATUS.PENDING,
                transactionRef: payload.transactionRef || '',
                paymentDate: hasExplicitManualRef ? new Date() : null,
              }),
        },
      },
      session ? { upsert: true, session } : { upsert: true }
    );

    await WorkerProfile.findByIdAndUpdate(
      updated.workerProfile,
      { $inc: { completedJobs: 1 } },
      session ? { session } : {}
    );

    return updated;
  };

  let session;
  let completedBooking;
  try {
    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      completedBooking = await runCompletion(session);
    });
  } catch (err) {
    // Standalone MongoDB without replica set throws code 20 / IllegalOperation on transactions
    if (
      err instanceof ApiError ||
      (err.code !== 20 && !String(err.message).includes('replica set'))
    ) {
      if (err instanceof ApiError) throw err;
    }
    completedBooking = await runCompletion(null);
  } finally {
    if (session) {
      await session.endSession();
    }
  }

  if (completedBooking) {
    await createAndEmitNotification({
      userId: completedBooking.customer,
      title: `Service Completed (${completedBooking.bookingCode})`,
      message: `${workerUser.name} completed ${completedBooking.serviceTitle}. You can now submit a review.`,
      type: 'booking',
      relatedBooking: completedBooking._id,
    });
  }

  return completedBooking;
}

export async function cancelBookingByActor(bookingId, actorUser, reason) {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }

  const isAuthorized =
    String(existing.customer) === String(actorUser._id) ||
    String(existing.worker) === String(actorUser._id) ||
    actorUser.role === USER_ROLES.ADMIN;

  if (!isAuthorized) {
    throw new ApiError(403, 'You are not authorized to cancel this booking');
  }

  assertValidBookingTransition(existing.status, BOOKING_STATUS.CANCELLED);

  const updated = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: { $in: ACTIVE_BOOKING_STATUSES },
    },
    {
      $set: {
        status: BOOKING_STATUS.CANCELLED,
        cancellationReason: reason,
        cancelledBy: actorUser._id,
      },
      $push: {
        statusHistory: {
          status: BOOKING_STATUS.CANCELLED,
          changedBy: actorUser._id,
          role: actorUser.role,
          reason,
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(409, 'Booking cannot be cancelled in its current state');
  }

  await BookingSlotReservation.deleteOne({ booking: updated._id });

  await Payment.findOneAndUpdate(
    { booking: updated._id },
    { $set: { status: PAYMENT_STATUS.CANCELLED } }
  );

  const actorIdStr = String(actorUser._id);
  const customerIdStr = String(updated.customer);
  const workerIdStr = String(updated.worker);

  if (actorIdStr === customerIdStr) {
    await createAndEmitNotification({
      userId: updated.worker,
      title: `Booking Cancelled (${updated.bookingCode})`,
      message: `${actorUser.name} cancelled ${updated.serviceTitle}: ${reason}`,
      type: 'booking',
      relatedBooking: updated._id,
    });
  } else if (actorIdStr === workerIdStr) {
    await createAndEmitNotification({
      userId: updated.customer,
      title: `Booking Cancelled (${updated.bookingCode})`,
      message: `${actorUser.name} cancelled ${updated.serviceTitle}: ${reason}`,
      type: 'booking',
      relatedBooking: updated._id,
    });
  } else {
    await Promise.all([
      createAndEmitNotification({
        userId: updated.customer,
        title: `Booking Cancelled by Admin (${updated.bookingCode})`,
        message: `${updated.serviceTitle} was cancelled by administrator: ${reason}`,
        type: 'booking',
        relatedBooking: updated._id,
      }),
      createAndEmitNotification({
        userId: updated.worker,
        title: `Booking Cancelled by Admin (${updated.bookingCode})`,
        message: `${updated.serviceTitle} was cancelled by administrator: ${reason}`,
        type: 'booking',
        relatedBooking: updated._id,
      }),
    ]);
  }

  if (actorUser.role !== USER_ROLES.ADMIN) {
    await notifyActiveAdmins({
      title: `Booking Cancelled (${updated.bookingCode})`,
      message: `${actorUser.name} (${actorUser.role}) cancelled ${updated.serviceTitle}: ${reason}`,
      type: 'booking',
      relatedBooking: updated._id,
    });
  }

  return updated;
}
