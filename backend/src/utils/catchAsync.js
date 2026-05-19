/**
 * Wraps async route handlers so rejected promises become next(err).
 */
export function catchAsync(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
