/**
 * Wraps async route handlers/controllers and forwards errors to Express error middleware.
 *
 * @param {Function} fn
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
