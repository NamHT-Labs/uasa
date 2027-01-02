import type { TaskRepository } from '../application/ports.ts';
import type { Task } from '../domain/task.ts';

/** For tests and the first days of a project. The data is gone after a restart. */
export class InMemoryTaskRepository implements TaskRepository {
  readonly #tasks = new Map<string, Task>();

  save(task: Task): Promise<void> {
    this.#tasks.set(task.id, task);
    return Promise.resolve();
  }

  update(id: string, change: (task: Task) => Task): Promise<Task | null> {
    // Read and write without a pause between them. A `change` that throws rejects the promise.
    return Promise.resolve().then(() => {
      const task = this.#tasks.get(id);
      if (!task) return null;
      const changed = change(task);
      this.#tasks.set(id, changed);
      return changed;
    });
  }

  list(): Promise<Task[]> {
    return Promise.resolve([...this.#tasks.values()]);
  }
}
