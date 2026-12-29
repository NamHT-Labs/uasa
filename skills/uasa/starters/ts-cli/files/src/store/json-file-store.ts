import { readFile, rename, writeFile } from 'node:fs/promises';
import type { TaskStore } from '../commands/command.ts';
import type { Task } from '../core/tasks.ts';
import { UserError } from '../core/user-error.ts';

export class JsonFileStore implements TaskStore {
  readonly #file: string;

  constructor(file: string) {
    this.#file = file;
  }

  async load(): Promise<Task[]> {
    let text: string;
    try {
      text = await readFile(this.#file, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];
      throw error;
    }
    try {
      const tasks: unknown = JSON.parse(text);
      if (Array.isArray(tasks)) return tasks as Task[];
    } catch {
      // Answered below: starting with an empty list would overwrite the user's data.
    }
    throw new UserError(`${this.#file} is damaged. Repair or move it, then try again.`);
  }

  async save(tasks: Task[]): Promise<void> {
    const temporary = `${this.#file}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(tasks, null, 2)}\n`);
    await rename(temporary, this.#file); // a crash leaves the old file or the new one, never half of it
  }
}
