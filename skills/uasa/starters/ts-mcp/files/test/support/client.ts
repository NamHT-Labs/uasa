import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { buildApp, type App, type AppOptions } from '../../src/app.ts';
import { tokenVerifier } from '../../src/shared/tokens.ts';

export const URL_OF_SERVER = 'http://127.0.0.1:3000/mcp';
const ISSUER = 'https://login.test/';
const { publicKey, privateKey } = await generateKeyPair('ES256');
const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: 'ES256' }] });

type Claims = { user?: string; scope?: string; issuer?: string; audience?: string; expires?: string };

export function tokenFor({
  user = 'alice',
  scope = 'tasks:read tasks:write',
  issuer = ISSUER,
  audience = URL_OF_SERVER,
  expires = '5m',
}: Claims = {}): Promise<string> {
  return new SignJWT({ scope })
    .setProtectedHeader({ alg: 'ES256' })
    .setSubject(user)
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expires)
    .sign(privateKey);
}

export const testApp = (options: Partial<AppOptions> = {}): App =>
  buildApp({
    url: URL_OF_SERVER,
    verifyToken: tokenVerifier({ keys, issuer: ISSUER, url: URL_OF_SERVER }),
    ...options,
  });

/** A real client that talks to the app without a port. */
export async function connect(app: App, claims: Claims = {}): Promise<Client> {
  const token = await tokenFor(claims);
  const client = new Client({ name: 'test', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(URL_OF_SERVER), {
      fetch: (url, init) => app.fetch(new Request(url, init)),
      requestInit: { headers: { authorization: `Bearer ${token}` } },
    }),
  );
  return client;
}

/** What a tool answered: its data, or the text of its error. */
export async function call(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content;
  return {
    data: result.structuredContent as Record<string, unknown> | undefined,
    error: result.isError && first?.type === 'text' ? first.text : undefined,
  };
}
