// Operational errors: safe to show their message to the client.
export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST', details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(msg = 'Bad request', details) {
    return new AppError(msg, 400, 'BAD_REQUEST', details);
  }
  static unauthorized(msg = 'Please sign in to continue') {
    return new AppError(msg, 401, 'UNAUTHORIZED');
  }
  static forbidden(msg = 'You do not have permission to do this') {
    return new AppError(msg, 403, 'FORBIDDEN');
  }
  static notFound(msg = 'Not found') {
    return new AppError(msg, 404, 'NOT_FOUND');
  }
  static conflict(msg = 'Conflict') {
    return new AppError(msg, 409, 'CONFLICT');
  }
}
