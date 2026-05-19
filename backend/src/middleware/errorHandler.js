import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Central error handler — returns JSON with correct status codes.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let statusCode = typeof err.statusCode === 'number' ? err.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  }

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid identifier';
  }
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation error';
    details = Object.values(err.errors).map((e) => e.message);
  }
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate key — record already exists';
  }

  if (err instanceof multer.MulterError) {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File exceeds maximum upload size'
        : err.message || 'Upload error';
  }

  const payload = {
    success: false,
    message,
    ...(details ? { details } : {}),
  };

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  if (statusCode === 429 && typeof err.retryAfterSec === 'number') {
    res.setHeader('Retry-After', String(err.retryAfterSec));
  }

  res.status(statusCode).json(payload);
}

export function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
