/** The public face of the module. Other code imports from here only. */
export { TaskService } from './application/task-service.ts';
export { InMemoryTaskRepository } from './infrastructure/in-memory-task-repository.ts';
export { registerTaskTools } from './mcp/task.tools.ts';
export type { TaskRepository } from './application/ports.ts';
