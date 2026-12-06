import { z } from 'zod';
import { objectIdSchema } from './bookingValidators.js';

export const conversationIdParamSchema = z.object({
  id: objectIdSchema,
});

export const sendMessageSchema = z.object({
  message: z
    .string({ required_error: 'Message is required' })
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message cannot exceed 2000 characters'),
});
