import type { Task } from '../core/tasks.ts';

/** What a command may use from outside. main.ts provides the real things, tests provide fakes. */
export interface Context {
  store: TaskStore;
  now: () => Date;
  io: { out: (line: string) => void; error: (line: string) => void };
}

export interface TaskStore {
  load(): Promise<Task[]>;
  save(tasks: Task[]): Promise<void>;
}

export interface Command {
  usage: string;
  summary: string;
  run(args: string[], context: Context): Promise<void>;
}
