import { chmod, readFile, rename, stat, writeFile } from 'node:fs/promises';
import type { TaskStore } from '../commands/command.ts';
import type { Task } from '../core/tasks.ts';
import { UserError } from '../core/user-error.ts';

const isMissing = (error: unknown) => error instanceof Error && 'code' in error && error.code === 'ENOENT';

/** The file comes from outside: somebody may have edited it. */
function isTask(value: unknown): value is Task {
  const task = (value ?? {}) as Partial<Record<keyof Task, unknown>>;
  return (
    Number.isInteger(task.id) &&
    typeof task.title === 'string' &&
    typeof task.createdAt === 'string' &&
    (task.completedAt === null || typeof task.completedAt === 'string')
  );
}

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
      if (isMissing(error)) return [];
      throw error;
    }
    try {
      const tasks: unknown = JSON.parse(text);
      if (Array.isArray(tasks) && tasks.every(isTask)) return tasks;
    } catch {
      // Answered below: starting with an empty list would overwrite the user's data.
    }
    throw new UserError(`${this.#file} is damaged. Repair or move it, then try again.`);
  }

  async save(tasks: Task[]): Promise<void> {
    // The new file replaces the old one, so it takes over its permissions: a private list stays private.
    const mode = await stat(this.#file).then(
      (old) => old.mode & 0o777,
      (error: unknown) => {
        if (isMissing(error)) return undefined;
        throw error;
      },
    );
    const temporary = `${this.#file}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(tasks, null, 2)}\n`, { mode: mode ?? 0o666 });
    if (mode !== undefined) await chmod(temporary, mode); // the umask may have taken bits away
    await rename(temporary, this.#file); // a crash leaves the old file or the new one, never half of it
  }
}
