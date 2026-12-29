import type { Task } from '../domain/task.ts';
import type { TaskSource } from './task-source.ts';

/** For tests and the first days of a project. The data is gone after a restart. */
export class InMemoryTaskSource implements TaskSource {
  #tasks: Task[] = [];

  list(): Promise<Task[]> {
    return Promise.resolve([...this.#tasks]);
  }

  create(title: string): Promise<void> {
    this.#tasks.push({ id: crypto.randomUUID(), title, completed: false });
    return Promise.resolve();
  }

  complete(id: string): Promise<void> {
    this.#tasks = this.#tasks.map((task) => (task.id === id ? { ...task, completed: true } : task));
    return Promise.resolve();
  }
}
