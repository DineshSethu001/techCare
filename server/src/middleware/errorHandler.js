import mongoose from 'mongoose';
import { ZodError } from 'zod';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

function zodDetails(err) {
  return err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
}

function normalise(err) {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    return new AppError(
      'Please check the highlighted fields',
      422,
      'VALIDATION_ERROR',
      zodDetails(err),
    );
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new AppError('Please check the highlighted fields', 422, 'VALIDATION_ERROR', details);
  }
  if (err instanceof mongoose.Error.CastError) {
    return new AppError(`Invalid ${err.path}`, 400, 'INVALID_ID');
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    return new AppError(`That ${field} is already in use`, 409, 'DUPLICATE');
  }
  if (err instanceof jwt.TokenExpiredError) {
    return new AppError('Your session has expired. Please sign in again.', 401, 'SESSION_EXPIRED');
  }
  if (err instanceof jwt.JsonWebTokenError) {
    return new AppError('Please sign in to continue', 401, 'UNAUTHORIZED');
  }
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'Each image must be 5 MB or smaller',
      LIMIT_FILE_COUNT: 'You can upload at most 5 images',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
    };
    return new AppError(messages[err.code] ?? 'Upload failed', 400, err.code);
  }
  if (err?.type === 'entity.too.large') {
    return new AppError('Request body is too large', 413, 'PAYLOAD_TOO_LARGE');
  }
  if (err?.type === 'entity.parse.failed') {
    return new AppError('Malformed JSON body', 400, 'BAD_JSON');
  }

  const unknown = new AppError('Something went wrong. Please try again.', 500, 'INTERNAL_ERROR');
  unknown.isOperational = false;
  return unknown;
}

export function errorHandler(err, req, res, _next) {
  const e = normalise(err);

  if (e.statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  const body = { message: e.message, code: e.code };
  if (e.details) body.details = e.details;
  // Stack traces only outside production, and only for unexpected errors.
  if (!env.isProd && !e.isOperational) body.stack = err.stack;

  res.status(e.statusCode).json(body);
}
