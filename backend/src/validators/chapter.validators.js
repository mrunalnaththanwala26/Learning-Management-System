import Joi from 'joi';
import { FIELD_MSG } from './fieldRules.js';

export const createChapterSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(200)
    .required()
    .messages({
      'string.min': FIELD_MSG.titleChapter,
      'string.max': FIELD_MSG.titleChapter,
      'string.empty': 'Chapter title is required',
    }),
  content: Joi.string().allow('').max(50000).default('').messages({
    'string.max': 'Chapter description must be at most 50000 characters',
  }),
});

export const updateChapterSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).messages({
    'string.min': FIELD_MSG.titleChapter,
    'string.max': FIELD_MSG.titleChapter,
  }),
  content: Joi.string().allow('').max(50000).messages({
    'string.max': 'Chapter description must be at most 50000 characters',
  }),
})
  .min(1)
  .messages({ 'object.min': 'Provide at least one field to update' });
