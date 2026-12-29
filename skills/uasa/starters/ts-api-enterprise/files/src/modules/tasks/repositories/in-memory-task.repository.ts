import type { Task } from '../entities/task.entity.ts';
import type { TaskRepository } from './task.repository.ts';

/** For tests and the first days of a project. The data is gone after a restart. */
export class InMemoryTaskRepository implements TaskRepository {
  readonly #tasks = new Map<string, Task>();

  save(task: Task): Promise<void> {
    this.#tasks.set(task.id, task);
    return Promise.resolve();
  }

  findById(id: string): Promise<Task | null> {
    return Promise.resolve(this.#tasks.get(id) ?? null);
  }

  list(): Promise<Task[]> {
    return Promise.resolve([...this.#tasks.values()]);
  }
}
