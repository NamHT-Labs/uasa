import type { TaskRepository } from '../application/ports.ts';
import type { Task } from '../domain/task.ts';

/** For tests and the first days of a project. The data is gone after a restart. */
export class InMemoryTaskRepository implements TaskRepository {
  readonly #tasks = new Map<string, Task>();

  save(task: Task): Promise<void> {
    this.#tasks.set(task.id, task);
    return Promise.resolve();
  }

  findById(owner: string, id: string): Promise<Task | null> {
    const task = this.#tasks.get(id);
    return Promise.resolve(task?.owner === owner ? task : null);
  }

  list(owner: string, limit: number): Promise<Task[]> {
    const own = [...this.#tasks.values()].filter((task) => task.owner === owner);
    return Promise.resolve(own.slice(0, limit));
  }
}
