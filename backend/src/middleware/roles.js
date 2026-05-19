import { ROLES } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Factory: allows only listed roles (OR).
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }
    next();
  };
}

export { ROLES };
