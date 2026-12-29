'use server';

import { revalidatePath } from 'next/cache';
import { taskSource } from './data/task-source.ts';
import { emptyForm, parseTitle, type FormState } from './domain/task.ts';

export async function createTask(_previous: FormState, form: FormData): Promise<FormState> {
  const input = form.get('title');
  const result = parseTitle(input);
  if (!result.ok) return { problem: result.problem, title: typeof input === 'string' ? input : '' };
  await taskSource.create(result.title);
  revalidatePath('/');
  return emptyForm;
}

export async function completeTask(form: FormData): Promise<void> {
  const id = form.get('id');
  if (typeof id !== 'string') return;
  await taskSource.complete(id);
  revalidatePath('/');
}
