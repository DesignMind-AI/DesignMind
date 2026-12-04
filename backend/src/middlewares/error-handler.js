import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? 'Internal server error.';
  let details = error.details;

  if (error?.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists.';
    details = undefined;
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Internal server error.';
    details = undefined;
  }

  const response = { success: false, message };
  if (details && env.nodeEnv !== 'production') response.details = details;
  if (env.nodeEnv !== 'production' && error.stack) response.stack = error.stack;

  res.status(statusCode).json(response);
}
