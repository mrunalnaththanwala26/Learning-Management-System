import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import {
  assertLoginAllowed,
  clearLoginFailures,
  getClientIp,
  recordLoginFailure,
} from '../middleware/loginThrottle.js';
import { sendForgotPasswordEmail } from '../services/passwordInvite.service.js';
import { hashToken } from '../utils/cryptoToken.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';

/**
 * Issue JWT on successful credential check (no public registration).
 * After LOGIN_FAILURE_THRESHOLD failed attempts per IP, login is temporarily blocked (429).
 */
export const login = catchAsync(async (req, res) => {
  const ip = getClientIp(req);
  assertLoginAllowed(ip);

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    recordLoginFailure(ip);
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.password) {
    recordLoginFailure(ip);
    throw new ApiError(
      403,
      'Password is not set yet. Open the invitation email or use Forgot password to create one.'
    );
  }

  if (!(await user.comparePassword(password))) {
    recordLoginFailure(ip);
    throw new ApiError(401, 'Invalid email or password');
  }

  clearLoginFailures(ip);

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

/** Current user profile (requires Bearer token). */
export const me = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(401, 'User not found');
  res.status(200).json({ success: true, data: user });
});

/**
 * Sends a reset link if the account exists (always responds generically).
 */
export const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  const generic = {
    success: true,
    message: 'If an account exists for that email, we sent password instructions.',
  };

  if (!user) {
    return res.status(200).json(generic);
  }

  try {
    await sendForgotPasswordEmail(user);
  } catch (err) {
    console.error('[forgotPassword]', err);
    throw new ApiError(502, err.message || 'Unable to send email right now.');
  }

  res.status(200).json(generic);
});

/**
 * Completes invite or forgot-password using the raw token from the email link.
 */
export const resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  const hashed = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+password +passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired link. Request a new one from Forgot password.');
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password saved. You can sign in now.',
  });
});
