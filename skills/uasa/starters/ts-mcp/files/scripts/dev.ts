// For your own machine only: starts the server with a key that exists as long as this process, and prints a token
// for it. The real server never issues tokens.
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { buildApp } from '../src/app.ts';
import { serve } from '../src/serve.ts';
import { tokenVerifier } from '../src/shared/tokens.ts';

const port = Number(process.env.PORT ?? 3000);
const url = `http://127.0.0.1:${port}/mcp`;
const issuer = 'this-process';
const { publicKey, privateKey } = await generateKeyPair('ES256');
const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: 'ES256' }] });

await serve(buildApp({ url, verifyToken: tokenVerifier({ keys, issuer, url }) }), {
  host: '127.0.0.1',
  port,
  publicUrl: url,
});
const token = await new SignJWT({ scope: 'tasks:read tasks:write' })
  .setProtectedHeader({ alg: 'ES256' })
  .setSubject(process.env.DEV_USER ?? 'dev')
  .setIssuer(issuer)
  .setAudience(url)
  .setExpirationTime('8h')
  .sign(privateKey);

console.log(`${url} is ready. The data is gone when you stop it.

Try it with Claude Code:
  claude mcp add --transport http {{name}} ${url} --header "Authorization: Bearer ${token}"
`);
