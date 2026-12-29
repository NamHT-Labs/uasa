/** The public face of the module. Other code imports from here only. */
export { InMemoryTaskRepository } from './infrastructure/in-memory-task-repository.ts';
export { tasksModule } from './http/task.routes.ts';
export type { TaskRepository } from './application/ports.ts';
