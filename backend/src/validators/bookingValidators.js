import { z } from 'zod';
import { PAYMENT_METHODS } from '../constants/bookingStatus.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const objectIdSchema = z
  .string()
  .regex(objectIdRegex, 'Invalid MongoDB ObjectId');

export const createBookingSchema = z.object({
  workerId: objectIdSchema,
  categoryId: objectIdSchema,
  addressId: objectIdSchema.optional(),
  serviceAddress: z
    .string()
    .trim()
    .min(5, 'Service address must be at least 5 characters')
    .max(300),
  serviceTitle: z
    .string()
    .trim()
    .min(3, 'Service title must be at least 3 characters')
    .max(150),
  description: z.string().trim().max(1000).optional().default(''),
  scheduledDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'scheduledDate must use YYYY-MM-DD format'),
  timeSlot: z.string().trim().min(3, 'Time slot is required').max(60),
  paymentMethod: z
    .enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.UPI])
    .default(PAYMENT_METHODS.CASH),
});

export const reasonRequiredSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, 'A reason of at least 3 characters is required')
    .max(500),
});

export const completeBookingSchema = z.object({
  finalPrice: z.number().min(0).optional(),
  paymentMethod: z
    .enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.UPI])
    .optional(),
  transactionRef: z.string().trim().max(120).optional(),
});

export const createReviewSchema = z.object({
  bookingId: objectIdSchema,
  rating: z
    .number()
    .int('Rating must be a whole number between 1 and 5')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
  comment: z.string().trim().max(1000).optional().default(''),
});
