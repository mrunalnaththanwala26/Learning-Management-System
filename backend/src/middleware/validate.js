import { ApiError } from '../utils/ApiError.js';

const joiOpts = {
  abortEarly: false,
  stripUnknown: true,
  convert: true,
};

export function validateBody(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, joiOpts);
    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.') || 'root',
        message: d.message.replace(/"/g, ''),
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }
    req.body = value;
    next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, joiOpts);
    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.') || 'root',
        message: d.message.replace(/"/g, ''),
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }
    req.validatedQuery = value;
    next();
  };
}

export function validateParams(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, joiOpts);
    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.') || 'root',
        message: d.message.replace(/"/g, ''),
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }
    req.validatedParams = value;
    next();
  };
}
