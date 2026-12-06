import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, verifyToken } from '../utils/authCookie.js';

/** Require a valid session cookie belonging to an active admin. */
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) throw AppError.unauthorized();

  const payload = verifyToken(token); // throws → mapped to 401 by the error handler

  const admin = await Admin.findById(payload.sub).select('+tokenVersion');
  if (!admin || !admin.isActive || (admin.tokenVersion ?? 0) !== (payload.v ?? 0)) {
    clearAuthCookie(res);
    throw AppError.unauthorized('Your session is no longer valid. Please sign in again.');
  }

  req.admin = admin;
  next();
});

/** Allow only the listed roles. Use after protect. */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.admin) return next(AppError.unauthorized());
    if (!roles.includes(req.admin.role)) return next(AppError.forbidden());
    next();
  };
