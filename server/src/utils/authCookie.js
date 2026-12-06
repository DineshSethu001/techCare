import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function signToken(admin) {
  return jwt.sign(
    { sub: String(admin._id), role: admin.role, v: admin.tokenVersion ?? 0 },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN,
    },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

const baseCookie = () => ({
  httpOnly: true,
  secure: env.isProd, // browsers reject Secure cookies on plain-http localhost in some engines
  sameSite: 'strict',
  path: '/',
});

/**
 * "Keep me signed in" → persistent cookie for 1 day.
 * Otherwise → session cookie (gone when the browser closes). The JWT itself
 * always expires after JWT_EXPIRES_IN (1 day) either way.
 */
export function setAuthCookie(res, token, remember) {
  res.cookie(env.COOKIE_NAME, token, {
    ...baseCookie(),
    ...(remember ? { maxAge: ONE_DAY_MS } : {}),
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.COOKIE_NAME, baseCookie());
}
