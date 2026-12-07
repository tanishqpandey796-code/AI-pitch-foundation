import { User } from '../models/User.js';
import { WorkerProfile } from '../models/WorkerProfile.js';
import { Booking } from '../models/Booking.js';
import { Report } from '../models/Report.js';
import { BOOKING_STATUS } from '../constants/bookingStatus.js';
import {
  ACCOUNT_STATUSES,
  USER_ROLES,
  VERIFICATION_STATUSES,
} from '../constants/userRoles.js';
import { cancelBookingByActor } from '../services/bookingService.js';
import { createAndEmitNotification } from '../services/notificationService.js';
import { attachPaymentsToBookings } from '../services/paymentService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalWorkers,
    verifiedWorkers,
    pendingVerifications,
    totalBookings,
    pendingBookings,
    completedBookings,
    cancelledBookings,
    openReports,
  ] = await Promise.all([
    User.countDocuments({ role: USER_ROLES.CUSTOMER }),
    User.countDocuments({ role: USER_ROLES.WORKER }),
    WorkerProfile.countDocuments({
      verificationStatus: VERIFICATION_STATUSES.VERIFIED,
    }),
    WorkerProfile.countDocuments({
      verificationStatus: VERIFICATION_STATUSES.PENDING,
    }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: BOOKING_STATUS.PENDING }),
    Booking.countDocuments({ status: BOOKING_STATUS.COMPLETED }),
    Booking.countDocuments({ status: BOOKING_STATUS.CANCELLED }),
    Report.countDocuments({ status: 'OPEN' }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalCustomers,
        totalWorkers,
        verifiedWorkers,
        pendingVerifications,
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        openReports,
      },
      'Admin dashboard metrics fetched'
    )
  );
});

export const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { role: USER_ROLES.CUSTOMER };
  if (req.query.status) filter.accountStatus = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, items, 'Customers fetched', {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    })
  );
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: USER_ROLES.CUSTOMER },
    { accountStatus: req.body.accountStatus },
    { new: true, runValidators: true }
  );

  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, customer, 'Customer account status updated'));
});

export const listWorkers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.verificationStatus) {
    filter.verificationStatus = req.query.verificationStatus;
  }

  const [items, total] = await Promise.all([
    WorkerProfile.find(filter)
      .populate('user', 'name email phone accountStatus createdAt')
      .populate('categories', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    WorkerProfile.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, items, 'Workers fetched', {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    })
  );
});

export const approveWorker = asyncHandler(async (req, res) => {
  const workerProfile = await WorkerProfile.findOneAndUpdate(
    { $or: [{ _id: req.params.id }, { user: req.params.id }] },
    {
      $set: { verificationStatus: VERIFICATION_STATUSES.VERIFIED },
      $push: {
        verificationHistory: {
          action: 'APPROVED',
          note: req.body.note || 'Approved by administrator',
          reviewedBy: req.user._id,
        },
      },
    },
    { new: true }
  );

  if (!workerProfile) {
    throw new ApiError(404, 'Worker profile not found');
  }

  await User.findByIdAndUpdate(workerProfile.user, {
    accountStatus: ACCOUNT_STATUSES.ACTIVE,
  });

  await createAndEmitNotification({
    userId: workerProfile.user,
    title: 'Verification Approved',
    message:
      req.body.note ||
      'Your worker profile has been verified and activated by an administrator.',
    type: 'verification',
  });

  res
    .status(200)
    .json(new ApiResponse(200, workerProfile, 'Worker approved and verified'));
});

export const rejectWorker = asyncHandler(async (req, res) => {
  const workerProfile = await WorkerProfile.findOneAndUpdate(
    { $or: [{ _id: req.params.id }, { user: req.params.id }] },
    {
      $set: { verificationStatus: VERIFICATION_STATUSES.REJECTED },
      $push: {
        verificationHistory: {
          action: 'REJECTED',
          note: req.body.reason,
          reviewedBy: req.user._id,
        },
      },
    },
    { new: true }
  );

  if (!workerProfile) {
    throw new ApiError(404, 'Worker profile not found');
  }

  await createAndEmitNotification({
    userId: workerProfile.user,
    title: 'Verification Rejected',
    message: `Your verification application was rejected: ${req.body.reason}`,
    type: 'verification',
  });

  res
    .status(200)
    .json(new ApiResponse(200, workerProfile, 'Worker verification rejected'));
});

export const requestWorkerDocuments = asyncHandler(async (req, res) => {
  const workerProfile = await WorkerProfile.findOneAndUpdate(
    { $or: [{ _id: req.params.id }, { user: req.params.id }] },
    {
      $set: {
        verificationStatus: VERIFICATION_STATUSES.DOCUMENTS_REQUESTED,
      },
      $push: {
        verificationHistory: {
          action: 'DOCUMENTS_REQUESTED',
          note: req.body.reason,
          reviewedBy: req.user._id,
        },
      },
    },
    { new: true }
  );

  if (!workerProfile) {
    throw new ApiError(404, 'Worker profile not found');
  }

  await createAndEmitNotification({
    userId: workerProfile.user,
    title: 'Additional Verification Details Requested',
    message: `Administrator note: ${req.body.reason}`,
    type: 'verification',
  });

  res
    .status(200)
    .json(
      new ApiResponse(200, workerProfile, 'Additional documents requested')
    );
});

export const suspendWorker = asyncHandler(async (req, res) => {
  const workerProfile = await WorkerProfile.findOne({
    $or: [{ _id: req.params.id }, { user: req.params.id }],
  });

  if (!workerProfile) {
    throw new ApiError(404, 'Worker profile not found');
  }

  await User.findByIdAndUpdate(workerProfile.user, {
    accountStatus: ACCOUNT_STATUSES.SUSPENDED,
  });

  workerProfile.isAvailable = false;
  workerProfile.verificationHistory.push({
    action: 'SUSPENDED',
    note: req.body.reason,
    reviewedBy: req.user._id,
  });
  await workerProfile.save();

  await createAndEmitNotification({
    userId: workerProfile.user,
    title: 'Worker Account Suspended',
    message: `Your account has been suspended by an administrator: ${req.body.reason}`,
    type: 'verification',
  });

  res
    .status(200)
    .json(new ApiResponse(200, workerProfile, 'Worker account suspended'));
});

export const listAdminBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.scheduledDate) filter.scheduledDate = req.query.scheduledDate;

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name email phone')
      .populate('worker', 'name email phone')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  const enrichedItems = await attachPaymentsToBookings(items);

  res.status(200).json(
    new ApiResponse(200, enrichedItems, 'Bookings fetched', {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    })
  );
});

export const cancelBookingAsAdmin = asyncHandler(async (req, res) => {
  const booking = await cancelBookingByActor(
    req.params.id,
    req.user,
    req.body.reason
  );
  res
    .status(200)
    .json(new ApiResponse(200, booking, 'Booking cancelled by administrator'));
});

export const listReports = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const reports = await Report.find(filter)
    .populate('customer', 'name email')
    .populate('worker', 'name email')
    .populate('booking', 'bookingCode serviceTitle status')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, reports, 'Reports fetched'));
});

export const updateReportStatus = asyncHandler(async (req, res) => {
  const updates = {
    status: req.body.status,
    reviewedBy: req.user._id,
  };
  if (req.body.adminNotes !== undefined) updates.adminNotes = req.body.adminNotes;
  if (req.body.resolutionReason !== undefined) {
    updates.resolutionReason = req.body.resolutionReason;
  }

  const updated = await Report.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(404, 'Report not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Report status updated'));
});
