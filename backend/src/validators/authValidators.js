import { z } from 'zod';
import { PUBLIC_REGISTER_ROLES } from '../constants/userRoles.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number must be at least 7 characters')
    .max(20),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
  role: z
    .enum(PUBLIC_REGISTER_ROLES, {
      errorMap: () => ({
        message: 'Role must be either customer or worker',
      }),
    })
    .default('customer'),
  profession: z.string().trim().max(100).optional(),
  experienceYears: z.number().min(0).max(70).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required').optional(),
});

export const updateCustomerProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(50),
  street: z.string().trim().min(3, 'Street address is required').max(250),
  area: z.string().trim().min(2, 'Area is required').max(100),
  city: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  isDefault: z.boolean().optional(),
  coordinates: z
    .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
    .optional(),
});
