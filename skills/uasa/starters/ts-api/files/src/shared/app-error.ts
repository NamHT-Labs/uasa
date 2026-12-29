export type ErrorKind = 'invalid' | 'forbidden' | 'not_found' | 'conflict';

/** A failure the caller can expect. `code` is part of the API and stays stable. */
export class AppError extends Error {
  readonly kind: ErrorKind;
  readonly code: string;

  constructor(kind: ErrorKind, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.code = code;
  }
}
