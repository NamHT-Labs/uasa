import { buildApp } from './app.ts';
import { readConfig } from './config/config.ts';
import { AnthropicModel, FolderLibrary, SearchOnlyModel } from './modules/assistant/index.ts';

const config = readConfig(process.env);
const app = buildApp({
  logger: { level: config.LOG_LEVEL },
  users: config.ACCESS_TOKENS,
  library: new FolderLibrary('knowledge'),
  model: config.MODEL === 'search-only' ? new SearchOnlyModel() : new AnthropicModel(config.MODEL),
  perDay: { questions: config.QUESTIONS_PER_DAY, tokens: config.TOKENS_PER_DAY },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close());
}

await app.listen({ host: config.HOST, port: config.PORT });
