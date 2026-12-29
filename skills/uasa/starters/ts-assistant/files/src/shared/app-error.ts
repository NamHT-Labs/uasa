export type ErrorKind = 'invalid' | 'unauthenticated' | 'not_found' | 'limited' | 'unavailable';

/** A failure the caller can expect. `code` is part of the API and stays stable. */
export class AppError extends Error {
  readonly kind: ErrorKind;
  readonly code: string;

  constructor(kind: ErrorKind, code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AppError';
    this.kind = kind;
    this.code = code;
  }
}
