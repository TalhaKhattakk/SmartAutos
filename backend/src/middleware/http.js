import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/errors.js';

/** Express 4 does not catch rejected promises, so every handler is wrapped. */
export const wrap = (...handlers) =>
  handlers.map((handler) => async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (err) {
      next(err);
    }
  });

export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue.path.join('.');
  throw new ApiError(400, 'VALIDATION_ERROR', field ? `${field}: ${issue.message}` : issue.message, result.error.issues);
}

export const limiter = (max, minutes) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: env.isProduction ? max : max * 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new ApiError(429, 'RATE_LIMITED', 'Too many attempts. Please wait a few minutes.')),
  });

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, 'NOT_FOUND', `No API route for ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let { status, code, message, details } = err;
  if (err.code === 11000) {
    [status, code, message] = [409, 'DUPLICATE', 'A record with these details already exists.'];
  } else if (err.name === 'ValidationError' || err.name === 'CastError') {
    [status, code, message] = [400, 'VALIDATION_ERROR', 'Some of the submitted values are not valid.'];
  } else if (err.name === 'MulterError') {
    [status, code, message] = [400, 'UPLOAD_ERROR', err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller.' : 'Upload rejected: at most 8 images.'];
  } else if (err.type === 'entity.too.large') {
    [status, code, message] = [413, 'TOO_LARGE', 'The request is too large.'];
  }
  // Errors raised on purpose (such as an AI service being down) keep their own status and message.
  if (!(err instanceof ApiError) && (!status || status >= 500)) {
    console.error(err);
    [status, code, message, details] = [500, 'SERVER_ERROR', 'Server error occurred. Please try again later.', null];
  }
  res.status(status).json({ code, message, details: details || null });
}
