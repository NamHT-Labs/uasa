/** The public face of the module. Other code imports from here only. */
import type { FastifyPluginCallback } from 'fastify';
import { taskController } from './controllers/task.controller.ts';
import { TaskService, type TaskServiceDependencies } from './services/task.service.ts';

export const tasksModule = (dependencies: TaskServiceDependencies): FastifyPluginCallback =>
  taskController(new TaskService(dependencies));

export { InMemoryTaskRepository } from './repositories/in-memory-task.repository.ts';
export type { TaskRepository } from './repositories/task.repository.ts';
