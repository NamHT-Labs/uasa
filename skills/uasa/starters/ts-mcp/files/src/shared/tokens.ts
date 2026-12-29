import { OAuthError, OAuthErrorCode, type AuthInfo } from '@modelcontextprotocol/server';
import { jwtVerify, type JWTVerifyGetKey } from 'jose';

export type VerifyToken = (token: string) => Promise<AuthInfo>;

/** Checks signature, issuer, address and age of a token. Who may do what is decided later, for each tool. */
export function tokenVerifier(options: { keys: JWTVerifyGetKey; issuer: string; url: string }): VerifyToken {
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, options.keys, {
        issuer: options.issuer,
        audience: options.url,
        algorithms: ['RS256', 'ES256', 'EdDSA'],
        requiredClaims: ['sub', 'exp'],
      });
      const scopes = typeof payload.scope === 'string' ? payload.scope.split(' ').filter(Boolean) : [];
      return {
        token,
        clientId: payload.sub ?? '',
        scopes,
        resource: new URL(options.url),
        ...(payload.exp !== undefined && { expiresAt: payload.exp }),
      };
    } catch {
      throw new OAuthError(OAuthErrorCode.InvalidToken, 'The token is not valid for this server');
    }
  };
}
