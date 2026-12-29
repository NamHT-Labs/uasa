import { AppError } from '../../../common/errors/app-error.ts';
import { TASK_ERRORS } from '../constants/task.constants.ts';

export type Task = Readonly<{
  id: string;
  title: string;
  createdAt: Date;
  completedAt: Date | null;
}>;

export function createTask(input: { id: string; title: string; now: Date }): Task {
  return { id: input.id, title: input.title, createdAt: input.now, completedAt: null };
}

export function completeTask(task: Task, now: Date): Task {
  if (task.completedAt) {
    throw new AppError('conflict', TASK_ERRORS.alreadyCompleted, 'The task is already completed.');
  }
  return { ...task, completedAt: now };
}
