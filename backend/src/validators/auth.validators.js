import Joi from 'joi';
import { RESET_TOKEN_HEX } from './fieldRules.js';

export const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(254)
    .required()
    .messages({
      'string.email': 'Enter a valid email address',
      'string.empty': 'Email is required',
      'string.max': 'Email is too long',
    }),
  password: Joi.string()
    .min(1)
    .max(128)
    .required()
    .messages({
      'string.empty': 'Password is required',
      'string.max': 'Password must be at most 128 characters',
    }),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(254)
    .required()
    .messages({
      'string.email': 'Enter a valid email address',
      'string.empty': 'Email is required',
    }),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .trim()
    .pattern(RESET_TOKEN_HEX)
    .required()
    .messages({
      'string.pattern.base': 'Invalid or corrupted reset link — open the link from your email again',
      'string.empty': 'Reset token is required',
    }),
  password: Joi.string()
    .min(8)
    .max(128)
    .required()
    .messages({
      'string.min': 'Password must be at least {#limit} characters',
      'string.max': 'Password must be at most {#limit} characters',
      'string.empty': 'Password is required',
    }),
});
