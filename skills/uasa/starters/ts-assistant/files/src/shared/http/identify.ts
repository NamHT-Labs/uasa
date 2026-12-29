import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { AppError } from '../app-error.ts';

export type Identify = (request: FastifyRequest) => string;

const digest = (text: string) => createHash('sha256').update(text).digest();

/** Finds the person behind a bearer token. Replace it by the login of your application when there is one. */
export function byToken(users: ReadonlyMap<string, string>): Identify {
  const known = [...users].map(([token, name]) => ({ name, hash: digest(token) }));
  return (request) => {
    const hash = digest(request.headers.authorization?.replace(/^Bearer /i, '') ?? '');
    const user = known.find((candidate) => timingSafeEqual(candidate.hash, hash));
    if (!user) throw new AppError('unauthenticated', 'unauthenticated', 'Send a valid access token.');
    return user.name;
  };
}
