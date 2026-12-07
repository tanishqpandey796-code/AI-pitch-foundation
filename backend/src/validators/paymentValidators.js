import { z } from 'zod';
import { objectIdSchema } from './bookingValidators.js';

export const bookingIdParamSchema = z.object({
  bookingId: objectIdSchema,
});

export const paymentIdParamSchema = z.object({
  paymentId: objectIdSchema,
});

export const createRazorpayOrderSchema = z
  .object({
    bookingId: objectIdSchema,
  })
  .strict();

export const verifyRazorpayPaymentSchema = z.object({
  bookingId: objectIdSchema,
  razorpay_order_id: z.string().trim().min(5).max(120),
  razorpay_payment_id: z.string().trim().min(5).max(120),
  razorpay_signature: z.string().trim().min(10).max(256),
});
