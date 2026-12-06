import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { WorkerProfile } from '../models/WorkerProfile.js';
import { BOOKING_STATUS } from '../constants/bookingStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (String(booking.customer) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only review your own bookings');
  }

  if (booking.status !== BOOKING_STATUS.COMPLETED) {
    throw new ApiError(
      400,
      'Reviews can only be submitted for completed bookings'
    );
  }

  const existingReview = await Review.findOne({ booking: booking._id });
  if (existingReview) {
    throw new ApiError(409, 'A review has already been submitted for this booking');
  }

  const review = await Review.create({
    booking: booking._id,
    customer: req.user._id,
    worker: booking.worker,
    workerProfile: booking.workerProfile,
    rating,
    comment,
  });

  // Recalculate worker average rating cleanly
  const stats = await Review.aggregate([
    { $match: { workerProfile: booking.workerProfile } },
    {
      $group: {
        _id: '$workerProfile',
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await WorkerProfile.findByIdAndUpdate(booking.workerProfile, {
      rating: Number(stats[0].avgRating.toFixed(2)),
      reviewsCount: stats[0].totalReviews,
    });
  }

  res
    .status(201)
    .json(new ApiResponse(201, review, 'Review submitted successfully'));
});

export const listWorkerReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    $or: [{ workerProfile: req.params.id }, { worker: req.params.id }],
  };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('customer', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, reviews, 'Worker reviews fetched', {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    })
  );
});
