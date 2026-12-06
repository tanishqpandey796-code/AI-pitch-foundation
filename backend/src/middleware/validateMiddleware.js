import { ApiError } from '../utils/ApiError.js';

/**
 * Recursively strips MongoDB operator keys (`$...` or keys containing `.`)
 * to prevent NoSQL operator injection.
 */
export function sanitizeMongoPayload(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeMongoPayload);
  }

  if (value && typeof value === 'object' && value.constructor === Object) {
    const cleaned = {};
    for (const [key, nested] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = sanitizeMongoPayload(nested);
    }
    return cleaned;
  }

  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeMongoPayload(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeMongoPayload(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeMongoPayload(req.params);
  }
  next();
}

/**
 * Zod request validation middleware for body, query, or params.
 */
export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      return next(new ApiError(400, 'Validation failed', formattedErrors));
    }

    req[target] = result.data;
    return next();
  };
}
