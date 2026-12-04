import { AppError } from '../utils/app-error.js';

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new AppError('Request validation failed.', 400, result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))),
      );
    }

    req.body = result.data;
    next();
  };
}
