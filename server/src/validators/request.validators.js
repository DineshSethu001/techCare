import { z } from 'zod';
import {
  CONTACT_METHODS,
  LOCATION_TYPES,
  MOBILE_REGEX,
  PRIORITIES,
  REQUEST_ID_REGEX,
  REQUEST_STATUSES,
  REQUEST_STEPS,
  SERVICE_CATEGORIES,
  STATUS_GROUPS,
} from '../config/constants.js';
import { email, objectId } from './common.js';

const trimmed = (max) => z.string().trim().max(max);
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);
const optionalEmail = z
  .union([email, z.literal('')])
  .optional()
  .transform((v) => v || undefined);

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Multipart fields arrive as strings.
export const createRequestSchema = z
  .object({
    name: trimmed(80).min(2, 'Enter your name'),
    mobile: z.string().trim().regex(MOBILE_REGEX, 'Enter a 10-digit mobile number'),
    email: optionalEmail,
    category: z.enum(SERVICE_CATEGORIES, { errorMap: () => ({ message: 'Choose a category' }) }),
    serviceName: optionalText(120),
    deviceType: optionalText(80),
    brandModel: optionalText(120),
    problem: trimmed(2000).min(10, 'Describe the problem in at least 10 characters'),
    locationType: z.enum(LOCATION_TYPES).default('home_office'),
    address: optionalText(500),
    preferredDate: z
      .string()
      .optional()
      .transform((v) => (v ? new Date(v) : undefined))
      .refine((d) => !d || !Number.isNaN(d.getTime()), 'Invalid date')
      .refine((d) => !d || d >= startOfToday(), 'Choose today or a future date'),
    contactMethod: z.enum(CONTACT_METHODS).default('Phone'),
    website: z.string().max(0).optional(), // honeypot: must stay empty
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.locationType === 'home_office' && !v.address) {
      ctx.addIssue({ code: 'custom', path: ['address'], message: 'Enter the service address' });
    }
    if (v.contactMethod === 'Email' && !v.email) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Add an email to be contacted by email',
      });
    }
  });

export const trackSchema = z
  .object({
    requestId: z
      .string()
      .trim()
      .toUpperCase()
      .regex(REQUEST_ID_REGEX, 'Request ID looks like TC-261206-AB12'),
    contact: z
      .string()
      .trim()
      .min(3, 'Enter your mobile number or email')
      .max(254)
      .transform((v) => (v.includes('@') ? v.toLowerCase() : v.replace(/\D/g, ''))),
  })
  .strict();

export const reviewCreateSchema = trackSchema
  .extend({
    rating: z.coerce.number().int().min(1).max(5),
    comment: optionalText(1000),
  })
  .strict();

// ---------- admin ----------
export const listRequestsQuery = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['all', ...Object.keys(STATUS_GROUPS)]).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const money = z.coerce.number().min(0).max(10_000_000);
const nullable = (s) => s.nullable().optional();

export const patchRequestSchema = z
  .object({
    status: z.enum(REQUEST_STEPS).optional(), // Cancelled only via /cancel
    priority: z.enum(PRIORITIES).optional(),
    technician: nullable(objectId),
    quotedCharge: nullable(money),
    finalCharge: nullable(money),
    expectedDate: nullable(z.coerce.date()),
    statusNote: optionalText(500),
  })
  .strict()
  .refine((v) => Object.keys(v).some((k) => k !== 'statusNote'), 'Nothing to update');

export const noteSchema = z.object({ text: trimmed(2000).min(2, 'Write a message') }).strict();

export const completeSchema = z
  .object({
    finalCharge: money.optional(),
    warrantyMonths: z.coerce.number().int().min(0).max(60).optional(),
    note: optionalText(500),
  })
  .strict();

export const cancelSchema = z.object({ reason: trimmed(500).min(3, 'Give a reason') }).strict();

export { REQUEST_STATUSES };
