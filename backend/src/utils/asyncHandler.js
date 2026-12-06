/**
 * Wraps async Express controllers so rejected promises pass cleanly to next(error).
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
