'use server';

import { revalidatePath } from 'next/cache';
import { ROUTES } from '../../../common/constants/routes.constants.ts';
import { taskService } from '../services/task.service.ts';
import { emptyForm, type FormState } from '../types/task.types.ts';
import { parseTitle } from '../validators/task.validator.ts';

export async function createTask(_previous: FormState, form: FormData): Promise<FormState> {
  // Rights check goes here: there is no login yet. Refuse before anything is read or saved.
  const input = form.get('title');
  const result = parseTitle(input);
  if (!result.ok) return { problem: result.problem, title: typeof input === 'string' ? input : '' };
  await taskService.create(result.title);
  revalidatePath(ROUTES.home);
  return emptyForm;
}

export async function completeTask(form: FormData): Promise<void> {
  // Rights check goes here: may this user complete this task?
  const id = form.get('id');
  if (typeof id !== 'string') return;
  await taskService.complete(id);
  revalidatePath(ROUTES.home);
}
