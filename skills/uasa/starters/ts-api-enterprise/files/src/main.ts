import { buildApp } from './app.ts';
import { readConfig } from './config/config.ts';

const config = readConfig(process.env);
const app = buildApp({ logger: { level: config.LOG_LEVEL } });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close());
}

await app.listen({ host: config.HOST, port: config.PORT });
