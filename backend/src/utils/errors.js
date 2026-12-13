export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message, code = 'BAD_REQUEST', details) => new ApiError(400, code, message, details);
export const unauthorized = (message = 'Please sign in to continue.', code = 'UNAUTHORIZED') => new ApiError(401, code, message);
export const forbidden = (message = 'You do not have permission to perform this action.', code = 'FORBIDDEN') =>
  new ApiError(403, code, message);
export const notFound = (message = 'Record not found.') => new ApiError(404, 'NOT_FOUND', message);
export const conflict = (message, code = 'CONFLICT') => new ApiError(409, code, message);
