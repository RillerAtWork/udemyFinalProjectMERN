export class AppError extends Error {
  constructor(message, statusCode, details = "") {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
  static mapError(err) {
    if (err.name === "ValidationError") {
      return new AppError(
        "Validation failed",
        422,
        Object.values(err.errors).map((e) => e.message)
      );
    }
    if (err.name === "CastError") {
      return new AppError(`Invalid ${err.path}`, 400);
    }
    if (err.code === 11000) {
      return new AppError("Duplicate value", 409, err.keyValue);
    }
    if (err.name === "MongoServerError") {
      return new AppError("Database error", 500);
    }
    return new AppError("Internal server error", 500);
  }
}
