export class AppError extends Error {
  constructor(
    public code: string,
    message?: string,
    public status = 400
  ) {
    super(message || code);
    this.name = "AppError";
  }
}

export type ActionResult<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; code?: string };

export function toErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}