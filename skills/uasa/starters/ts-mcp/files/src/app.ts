import { randomUUID } from 'node:crypto';
import { createMcpHandler, McpServer, requireBearerAuth } from '@modelcontextprotocol/server';
import {
  InMemoryTaskRepository,
  registerTaskTools,
  TaskService,
  type TaskRepository,
} from './modules/tasks/index.ts';
import type { Report } from './shared/tool-result.ts';
import type { VerifyToken } from './shared/tokens.ts';

const ABOUT = { name: '{{name}}', version: '0.1.0' };

export type AppOptions = { url: string; verifyToken: VerifyToken; report?: Report; tasks?: TaskRepository };
export type App = { fetch(request: Request): Promise<Response>; close(): Promise<void> };

/** Assembles the server. This is the only place that chooses adapters. */
export function buildApp(options: AppOptions): App {
  const report = options.report ?? ((error) => console.error(error));
  const service = new TaskService({
    tasks: options.tasks ?? new InMemoryTaskRepository(),
    now: () => new Date(),
    newId: () => randomUUID(),
  });

  // Each request gets a server of its own, built for the person who sent it. Nothing is kept between requests.
  const mcp = createMcpHandler(
    ({ authInfo }) => {
      if (!authInfo) throw new Error('A request reached the tools without a checked token');
      const server = new McpServer(ABOUT, { maxToolInputElements: 1000 });
      registerTaskTools(server, service, authInfo.clientId, report);
      return server;
    },
    { onerror: report },
  );
  const checkToken = requireBearerAuth({
    verifier: { verifyAccessToken: options.verifyToken },
    expectedResource: new URL(options.url),
  });

  return {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/health') return Response.json({ status: 'ok' });
      if (pathname !== '/mcp') return Response.json({ error: { code: 'not_found' } }, { status: 404 });
      const caller = await checkToken(request);
      return caller instanceof Response ? caller : mcp.fetch(request, { authInfo: caller });
    },
    close: () => mcp.close(),
  };
}
