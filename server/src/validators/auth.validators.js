import { z } from 'zod';
import { email } from './common.js';

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1, 'Password is required').max(128),
    remember: z.boolean().optional().default(false),
  })
  .strict();
