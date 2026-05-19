import Joi from 'joi';
import { FIELD_MSG } from './fieldRules.js';
import { ROLES } from '../models/User.js';

export const createUserSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(120)
    .required()
    .messages({
      'string.min': FIELD_MSG.nameLen,
      'string.max': FIELD_MSG.nameLen,
      'string.empty': 'Name is required',
    }),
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
  password: Joi.string()
    .trim()
    .min(8)
    .max(128)
    .optional()
    .allow('', null)
    .messages({
      'string.min': FIELD_MSG.passwordLen,
      'string.max': FIELD_MSG.passwordLen,
    }),
  role: Joi.string()
    .valid(ROLES.INSTRUCTOR, ROLES.LEARNER)
    .required()
    .messages({
      'any.only': 'Role must be INSTRUCTOR or LEARNER',
      'any.required': 'Role is required',
    }),
});

export const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).messages({
    'string.min': FIELD_MSG.nameLen,
    'string.max': FIELD_MSG.nameLen,
  }),
  email: Joi.string().trim().lowercase().email().max(254).messages({
    'string.email': 'Enter a valid email address',
  }),
  password: Joi.string().trim().min(8).max(128).messages({
    'string.min': FIELD_MSG.passwordLen,
    'string.max': FIELD_MSG.passwordLen,
  }),
  role: Joi.string().valid(ROLES.INSTRUCTOR, ROLES.LEARNER).messages({
    'any.only': 'Role must be INSTRUCTOR or LEARNER',
  }),
})
  .min(1)
  .messages({ 'object.min': 'Provide at least one field to update' });
