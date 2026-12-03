// Carry an HTTP status alongside the normal Error message so an HTTP handler can translate an application failure.
export class AppError extends Error {
  constructor(
    // This constructor parameter also declares a public property that TypeScript prevents callers from reassigning.
    public readonly statusCode: number,
    message: string,
  ) {
    // Initialize the built-in Error fields before setting the custom name.
    super(message);
    this.name = "AppError";
  }
}
