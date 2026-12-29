import { AppError } from '../../../shared/app-error.ts';

export const MAX_TITLE_LENGTH = 200;

export type Task = Readonly<{
  id: string;
  owner: string;
  title: string;
  createdAt: Date;
  completedAt: Date | null;
}>;

export function createTask(input: { id: string; owner: string; title: string; now: Date }): Task {
  const title = input.title.trim();
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) {
    throw new AppError('invalid', 'task_title_invalid', `A title has 1 to ${MAX_TITLE_LENGTH} characters.`);
  }
  return { id: input.id, owner: input.owner, title, createdAt: input.now, completedAt: null };
}

export function completeTask(task: Task, now: Date): Task {
  if (task.completedAt) {
    throw new AppError('conflict', 'task_already_completed', 'The task is already completed.');
  }
  return { ...task, completedAt: now };
}
