import {
  createRazorpayOrderForBooking,
  getPaymentByBookingId,
  getPaymentById,
  listAdminPayments,
  markCashPaymentCollected,
  processRazorpayWebhook,
  selectCashPaymentForBooking,
  verifyRazorpayCheckoutPayment,
} from '../services/paymentService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const order = await createRazorpayOrderForBooking(
    req.body.bookingId,
    req.user
  );
  res
    .status(201)
    .json(new ApiResponse(201, order, 'Razorpay payment order created'));
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const result = await verifyRazorpayCheckoutPayment(req.body, req.user);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result,
        result.captured
          ? 'Payment verified and captured successfully'
          : 'Payment authorized; waiting for capture confirmation'
      )
    );
});

export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const signatureHeader = req.headers['x-razorpay-signature'] || '';
  const headerEventId = req.headers['x-razorpay-event-id'] || '';

  const result = await processRazorpayWebhook({
    rawBodyBuffer: req.body,
    signatureHeader,
    headerEventId,
  });

  res
    .status(200)
    .json(new ApiResponse(200, result, 'Webhook processed'));
});

export const selectCashPayment = asyncHandler(async (req, res) => {
  const payment = await selectCashPaymentForBooking(
    req.params.bookingId,
    req.user
  );
  res
    .status(200)
    .json(new ApiResponse(200, payment, 'Cash payment option selected'));
});

export const confirmCashCollection = asyncHandler(async (req, res) => {
  const payment = await markCashPaymentCollected(
    req.params.paymentId,
    req.user
  );
  res
    .status(200)
    .json(new ApiResponse(200, payment, 'Cash payment marked as collected'));
});

export const fetchPaymentByBooking = asyncHandler(async (req, res) => {
  const payment = await getPaymentByBookingId(req.params.bookingId, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, payment, 'Booking payment fetched'));
});

export const fetchPaymentById = asyncHandler(async (req, res) => {
  const payment = await getPaymentById(req.params.paymentId, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, payment, 'Payment record fetched'));
});

export const getAdminPayments = asyncHandler(async (req, res) => {
  const result = await listAdminPayments(req.query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.items,
        'Platform payments fetched',
        result.meta
      )
    );
});
