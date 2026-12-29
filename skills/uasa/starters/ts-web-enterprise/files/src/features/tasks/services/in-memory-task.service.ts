import type { TaskDto } from '../dto/task.dto.ts';
import type { TaskService } from './task.service.ts';

/** For tests and the first days of a project. The data is gone after a restart. */
export class InMemoryTaskService implements TaskService {
  #tasks: TaskDto[] = [];

  list(): Promise<TaskDto[]> {
    return Promise.resolve([...this.#tasks]);
  }

  create(title: string): Promise<void> {
    this.#tasks.push({ id: crypto.randomUUID(), title, completed_at: null });
    return Promise.resolve();
  }

  complete(id: string): Promise<void> {
    this.#tasks = this.#tasks.map((task) =>
      task.id === id && !task.completed_at ? { ...task, completed_at: new Date().toISOString() } : task,
    );
    return Promise.resolve();
  }
}
