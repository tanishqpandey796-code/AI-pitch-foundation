import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  acceptWorkerBooking,
  cancelBookingByActor,
  completeWorkerBooking,
  confirmBookingByCustomer,
  createBookingRequest,
  getBookingByIdForActor,
  listUserBookings,
  listWorkerPendingRequests,
  rejectWorkerBooking,
  startWorkerBooking,
} from '../services/bookingService.js';

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await createBookingRequest(req.user, req.body);
  res
    .status(201)
    .json(new ApiResponse(201, booking, 'Booking request created'));
});

export const listBookings = asyncHandler(async (req, res) => {
  const { items, meta } = await listUserBookings(req.user, req.query);
  res
    .status(200)
    .json(new ApiResponse(200, items, 'Bookings fetched', meta));
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await getBookingByIdForActor(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, booking, 'Booking details fetched'));
});

export const listWorkerRequests = asyncHandler(async (req, res) => {
  const requests = await listWorkerPendingRequests(req.user);
  res
    .status(200)
    .json(new ApiResponse(200, requests, 'Pending booking requests fetched'));
});

export const acceptBooking = asyncHandler(async (req, res) => {
  const booking = await acceptWorkerBooking(req.params.id, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, booking, 'Booking accepted'));
});

export const confirmBooking = asyncHandler(async (req, res) => {
  const booking = await confirmBookingByCustomer(req.params.id, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, booking, 'Booking confirmed'));
});

export const rejectBooking = asyncHandler(async (req, res) => {
  const booking = await rejectWorkerBooking(
    req.params.id,
    req.user,
    req.body.reason
  );
  res.status(200).json(new ApiResponse(200, booking, 'Booking rejected'));
});

export const startBooking = asyncHandler(async (req, res) => {
  const booking = await startWorkerBooking(req.params.id, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, booking, 'Booking marked as in progress'));
});

export const completeBooking = asyncHandler(async (req, res) => {
  const booking = await completeWorkerBooking(
    req.params.id,
    req.user,
    req.body
  );
  res
    .status(200)
    .json(new ApiResponse(200, booking, 'Booking completed successfully'));
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await cancelBookingByActor(
    req.params.id,
    req.user,
    req.body.reason
  );
  res.status(200).json(new ApiResponse(200, booking, 'Booking cancelled'));
});
