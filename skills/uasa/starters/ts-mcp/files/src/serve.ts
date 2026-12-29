import { createServer, type Server } from 'node:http';
import { hostHeaderValidation, originValidation, toNodeHandler } from '@modelcontextprotocol/node';
import type { App } from './app.ts';

/** Puts the app on a port. Only requests that name our own host pass, so that no web page can reach a local server. */
export async function serve(
  app: App,
  at: { host: string; port: number; publicUrl: string },
): Promise<{ server: Server; port: number }> {
  const hosts = [...new Set([new URL(at.publicUrl).hostname, 'localhost', '127.0.0.1'])];
  const [hostIsOurs, originIsOurs] = [hostHeaderValidation(hosts), originValidation(hosts)];
  const handle = toNodeHandler(app, {
    onerror: (error) => console.error(error),
    maxRequestBodySize: 1_000_000,
  });
  const server = createServer({ requestTimeout: 30_000 }, (request, response) => {
    if (!hostIsOurs(request, response) || !originIsOurs(request, response)) return;
    void handle(request as Parameters<typeof handle>[0], response); // Node allows undefined where the SDK does not
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject).listen(at.port, at.host, resolve);
  });
  const address = server.address();
  return { server, port: typeof address === 'object' && address ? address.port : at.port };
}
