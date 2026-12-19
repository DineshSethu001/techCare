import rateLimit from 'express-rate-limit';

const handler = (message) => (_req, res, _next, options) =>
  res.status(options.statusCode).json({ message, code: 'RATE_LIMITED' });

/** Baseline for the whole API. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many requests. Please slow down and try again shortly.'),
});

/** Strict: admin login. Successful sign-ins do not count. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many sign-in attempts. Please wait 15 minutes and try again.'),
});

/** Strict: "forgot password" and reset-link submissions. */
export const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many password reset attempts. Please wait 15 minutes and try again.'),
});

/** Strict: public request tracking (stops ID/contact enumeration). */
export const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many tracking attempts. Please wait a few minutes and try again.'),
});

/** Public form submissions (new requests, enquiries). */
export const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many submissions from this network. Please try again later.'),
});
