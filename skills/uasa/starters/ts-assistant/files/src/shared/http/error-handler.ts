import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError, type ErrorKind } from '../app-error.ts';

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
  if (error instanceof ZodError) {
    const details = error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
    return reply.status(400).send(body('invalid_request', 'The request is not valid.', details));
  }
  if ('statusCode' in error && error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send(body('invalid_request', error.message));
  }
  request.log.error({ err: error }, 'unexpected error');
  return reply.status(500).send(body('internal_error', 'Something went wrong.'));
}

export function handleNotFound(_request: FastifyRequest, reply: FastifyReply) {
  return reply.status(404).send(body('route_not_found', 'There is no such address.'));
}
