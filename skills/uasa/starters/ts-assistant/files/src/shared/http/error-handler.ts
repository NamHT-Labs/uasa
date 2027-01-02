import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError, type ErrorKind } from '../app-error.ts';
import { InvalidRequest } from './parse-input.ts';

const STATUS: Record<ErrorKind, number> = {
  invalid: 422,
  unauthenticated: 401,
  not_found: 404,
  limited: 429,
  unavailable: 503,
};

const body = (code: string, message: string, details?: unknown) => ({ error: { code, message, details } });

export function handleError(error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply) {
  if (error instanceof AppError) {
    if (error.cause) request.log.error({ err: error.cause }, error.code);
    return reply.status(STATUS[error.kind]).send(body(error.code, error.message));
  }
  if (error instanceof InvalidRequest) {
    return reply.status(400).send(body('invalid_request', error.message, error.details));
  }
  // Only what Fastify itself refuses keeps its status. The 401 of a library is our failure, and may quote a key.
  if (
    'code' in error &&
    String(error.code).startsWith('FST_') &&
    error.statusCode &&
    error.statusCode < 500
  ) {
    return reply.status(error.statusCode).send(body('invalid_request', error.message));
  }
  request.log.error({ err: error }, 'unexpected error');
  return reply.status(500).send(body('internal_error', 'Something went wrong.'));
}

export function handleNotFound(_request: FastifyRequest, reply: FastifyReply) {
  return reply.status(404).send(body('route_not_found', 'There is no such address.'));
}
