/** The public face of the module. Other code imports from here only. */
export { AssistantService } from './application/assistant-service.ts';
export { AnthropicModel } from './infrastructure/anthropic-model.ts';
export { FolderLibrary } from './infrastructure/folder-library.ts';
export { InMemoryUsageStore } from './infrastructure/in-memory-usage-store.ts';
export { SearchOnlyModel } from './infrastructure/search-only-model.ts';
export { assistantModule } from './http/assistant.routes.ts';
export type { LanguageModel, Library, Record as QuestionRecord } from './application/ports.ts';
export type { Answer, Draft, Passage } from './domain/answer.ts';
