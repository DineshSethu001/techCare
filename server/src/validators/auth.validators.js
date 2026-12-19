import { z } from 'zod';
import { email } from './common.js';
import { password } from './admin.validators.js';

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1, 'Password is required').max(128),
    remember: z.boolean().optional().default(false),
  })
  .strict();

export const forgotPasswordSchema = z.object({ email }).strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().regex(/^[a-f0-9]{64}$/, 'This reset link is invalid'),
    password,
  })
  .strict();
