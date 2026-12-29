import type { TaskRepository } from '../application/ports.ts';
import type { Task } from '../domain/task.ts';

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
