import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function json429(message) {
  return (req, res) => {
    res.status(429).json({
      success: false,
      message,
    });
  };
}

/** Limits how often an IP can request password-reset emails */
export const forgotPasswordLimiter = rateLimit({
  windowMs: env.forgotPasswordRateLimitWindowMs,
  limit: env.forgotPasswordRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: json429(
    'Too many password reset requests from this address. Please try again later.'
  ),
});
