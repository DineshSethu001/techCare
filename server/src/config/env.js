import 'dotenv/config';
import { z } from 'zod';

const bool = (def) =>
  z
    .enum(['true', 'false', '1', '0'])
    .default(def ? 'true' : 'false')
    .transform((v) => v === 'true' || v === '1');

const optional = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() !== '' ? v.trim() : undefined));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z
    .string()
    .default('http://localhost:5173')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim().replace(/\/$/, ''))
        .filter(Boolean),
    ),
  SERVER_PUBLIC_URL: z.string().url().default('http://localhost:5000'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI is required')
    .refine((v) => !/[<>]/.test(v), {
      message:
        'still contains a placeholder like <user>, <password> or <cluster>. Paste your real connection string from MongoDB Atlas (Connect → Drivers)',
    }),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  COOKIE_NAME: z.string().default('tc_admin'),

  SEED_ADMIN_NAME: optional,
  SEED_ADMIN_EMAIL: optional,
  SEED_ADMIN_PASSWORD: optional,

  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  CLOUDINARY_FOLDER: z.string().default('skr-systems/requests'),

  SMTP_HOST: optional,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: bool(false),
  SMTP_USER: optional,
  SMTP_PASS: optional,
  MAIL_FROM: z.string().default('SKR Systems <no-reply@example.com>'),

  WHATSAPP_PROVIDER: z.enum(['none', 'twilio', 'meta']).default('none'),
  DEFAULT_COUNTRY_CODE: z
    .string()
    .regex(/^\d{1,4}$/)
    .default('91'),
  TWILIO_ACCOUNT_SID: optional,
  TWILIO_AUTH_TOKEN: optional,
  TWILIO_WHATSAPP_FROM: optional,
  TWILIO_CONTENT_SID: optional,
  META_WA_TOKEN: optional,
  META_WA_PHONE_NUMBER_ID: optional,
  META_WA_API_VERSION: z.string().default('v21.0'),
  META_WA_VERIFY_TOKEN: optional,
  META_WA_APP_SECRET: optional,
  META_WA_TEMPLATE_NAME: optional,
  META_WA_TEMPLATE_LANG: z.string().default('en'),

  // WhatsApp alerts to the owner for new Contact messages (https://www.callmebot.com/blog/free-api-whatsapp-messages/).
  // Number with country code, digits only (e.g. 919876543210). Both empty = alerts off.
  OWNER_WHATSAPP_NUMBER: optional,
  CALLMEBOT_API_KEY: optional,

  // Google reviews (Places API (New)). Without a key the Google reviews block stays hidden.
  GOOGLE_PLACES_API_KEY: optional,
  // Optional: the business's place ID (starts with "ChIJ"). Looked up by name when left empty.
  GOOGLE_PLACE_ID: optional,
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  console.error('Copy server/.env.example to server/.env and fill in the values.');
  process.exit(1);
}

export const env = Object.freeze({
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
});
