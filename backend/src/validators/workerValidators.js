import { z } from 'zod';
import { objectIdSchema } from './bookingValidators.js';

export const updateWorkerProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  profession: z.string().trim().min(2).max(100).optional(),
  bio: z.string().trim().max(1000).optional(),
  categories: z.array(objectIdSchema).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).optional(),
  experienceYears: z.number().min(0).max(70).optional(),
  startingPrice: z.number().min(0).optional(),
  pricingType: z.enum(['starting', 'fixed']).optional(),
  serviceAreas: z.array(z.string().trim().min(1).max(100)).optional(),
  locationLabel: z.string().trim().max(120).optional(),
  coordinates: z
    .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
    .optional(),
  portfolio: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        caption: z.string().trim().max(300).optional(),
        imageUrl: z.string().trim().max(500).optional(),
      })
    )
    .optional(),
});

export const updateAvailabilitySchema = z.object({
  isAvailable: z.boolean({
    required_error: 'isAvailable boolean is required',
  }),
});

export const categoryBodySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  iconKey: z.string().trim().max(40).optional(),
  description: z
    .string()
    .trim()
    .min(5, 'Category description is required')
    .max(500),
  imageUrl: z.string().trim().max(500).optional(),
  popularTags: z.array(z.string().trim().min(1).max(40)).optional(),
  startingPrice: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const categoryStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminWorkerActionReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, 'Reason of at least 3 characters is required')
    .max(500),
});

export const adminOptionalNoteSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

export const adminCustomerStatusSchema = z.object({
  accountStatus: z.enum(['active', 'inactive', 'suspended']),
});

export const adminReportStatusSchema = z.object({
  status: z.enum(['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED']),
  adminNotes: z.string().trim().max(1000).optional(),
  resolutionReason: z.string().trim().max(500).optional(),
});
