import { createRemoteJWKSet } from 'jose';
import { buildApp } from './app.ts';
import { readConfig } from './config/config.ts';
import { serve } from './serve.ts';
import { tokenVerifier } from './shared/tokens.ts';

const config = readConfig(process.env);
const app = buildApp({
  url: config.PUBLIC_URL,
  verifyToken: tokenVerifier({
    keys: createRemoteJWKSet(new URL(config.AUTH_KEYS_URL)),
    issuer: config.AUTH_ISSUER,
    url: config.PUBLIC_URL,
  }),
});
const { server, port } = await serve(app, {
  host: config.HOST,
  port: config.PORT,
  publicUrl: config.PUBLIC_URL,
});
console.error(`Listening on ${config.HOST}:${port}, reached as ${config.PUBLIC_URL}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close();
    void app.close();
  });
}
