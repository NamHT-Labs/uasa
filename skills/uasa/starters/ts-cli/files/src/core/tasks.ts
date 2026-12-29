import { UserError } from './user-error.ts';

export type Task = Readonly<{ id: number; title: string; createdAt: string; completedAt: string | null }>;

export function addTask(tasks: readonly Task[], title: string, now: Date): Task[] {
  const trimmed = title.trim();
  if (!trimmed) throw new UserError('A task needs a title.');
  const id = Math.max(0, ...tasks.map((task) => task.id)) + 1;
  return [...tasks, { id, title: trimmed, createdAt: now.toISOString(), completedAt: null }];
}

export function completeTask(tasks: readonly Task[], id: number, now: Date): Task[] {
  const task = tasks.find((candidate) => candidate.id === id);
  if (!task) throw new UserError(`There is no task ${id}.`);
  if (task.completedAt) throw new UserError(`Task ${id} is already done.`);
  return tasks.map((other) => (other === task ? { ...task, completedAt: now.toISOString() } : other));
}

export function formatTask(task: Task): string {
  return `${task.completedAt ? '[x]' : '[ ]'} ${task.id}  ${task.title}`;
}
