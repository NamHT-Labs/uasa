import type { Task } from '../domain/task.ts';

/** What the module needs from a store. Adapters are in ../infrastructure. */
export interface TaskRepository {
  save(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  /** Oldest first. */
  list(): Promise<Task[]>;
}

export type Clock = () => Date;
export type IdGenerator = () => string;
