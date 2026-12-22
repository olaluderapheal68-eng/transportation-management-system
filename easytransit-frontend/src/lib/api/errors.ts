/** Message the backend error handler returns for every 5xx response. */
export const GENERIC_SERVER_MESSAGE = "An internal server error occurred.";

export class ApiError extends Error {
  readonly status: number;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    status: number,
    options: { isNetworkError?: boolean; isTimeout?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
  }

  /**
   * The backend hides the real reason behind every 5xx response, including
   * plain validation errors and database exceptions. The text carries no
   * detail, so the UI should not present it as a precise diagnosis.
   */
  get isGenericServerError(): boolean {
    return this.status >= 500 && this.message === GENERIC_SERVER_MESSAGE;
  }
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Try again."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
