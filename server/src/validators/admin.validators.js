import { z } from 'zod';
import { ADMIN_ROLES, ENQUIRY_STATUSES } from '../config/constants.js';
import { email, objectId } from './common.js';

const phone10 = z
  .string()
  .trim()
  .regex(/^\d{10}$/, 'Enter a 10-digit phone number');
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const technicianSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: phone10,
    skills: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
    isActive: z.boolean().default(true),
  })
  .strict();
export const technicianPatchSchema = technicianSchema.partial().strict();

export const enquiryCreateSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(80),
    email: z
      .union([email, z.literal('')])
      .optional()
      .transform((v) => v || undefined),
    phone: z
      .union([phone10, z.literal('')])
      .optional()
      .transform((v) => v || undefined),
    message: z.string().trim().min(10, 'Write at least 10 characters').max(2000),
    website: z.string().max(0).optional(), // honeypot
  })
  .strict()
  .refine((v) => v.email || v.phone, { path: ['email'], message: 'Give an email or phone number' });

export const enquiryListQuery = pageQuery.extend({
  status: z.enum(['all', ...ENQUIRY_STATUSES]).default('all'),
});
export const enquiryPatchSchema = z.object({ status: z.enum(ENQUIRY_STATUSES) }).strict();

export const reviewListQuery = pageQuery.extend({
  approved: z.enum(['all', 'true', 'false']).default('all'),
});
export const reviewPatchSchema = z.object({ approved: z.boolean() }).strict();

export const invoiceCreateSchema = z
  .object({
    request: objectId,
    items: z
      .array(
        z.object({
          description: z.string().trim().min(1).max(200),
          quantity: z.coerce.number().int().min(1).max(1000),
          unitPrice: z.coerce.number().min(0).max(10_000_000),
        }),
      )
      .min(1, 'Add at least one item')
      .max(50),
    taxRate: z.coerce.number().min(0).max(100).default(0),
  })
  .strict();

export const activityQuery = pageQuery.extend({
  action: z.string().trim().max(80).optional(),
  entity: z.string().trim().max(40).optional(),
});

export const password = z
  .string()
  .min(12, 'Use at least 12 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Include a letter')
  .regex(/\d/, 'Include a number');

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1).max(128), newPassword: password })
  .strict();

export const adminCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email,
    password,
    role: z.enum(ADMIN_ROLES),
  })
  .strict();
export const adminSetPasswordSchema = z.object({ password }).strict();

export const adminPatchSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    role: z.enum(ADMIN_ROLES).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const optionalSearch = optionalText(100);
