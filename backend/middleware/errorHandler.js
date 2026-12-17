import { config } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Handles requests to undefined routes.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Centralized Express error handling middleware.
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle malformed JSON request bodies from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body';
  }

  if (config.nodeEnv !== 'test' && statusCode >= 500) {
    console.error('[Error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
