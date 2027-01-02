import { revalidatePath } from 'next/cache';
import { beforeEach, expect, it, vi } from 'vitest';
import { completeTask, createTask } from '@/features/tasks/actions/task.actions.ts';
import { emptyForm } from '@/features/tasks/types/task.types.ts';

// An action checks and passes on. Where the data goes is not its business, so that part is a fake here.
const source = vi.hoisted(() => ({ create: vi.fn(), complete: vi.fn() }));
vi.mock('@/features/tasks/services/task.service.ts', () => ({ taskService: source }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
});

function formWith(name: string, value: string): FormData {
  const form = new FormData();
  form.set(name, value);
  return form;
}

it('saves a trimmed title and shows the page again', async () => {
  expect(await createTask(emptyForm, formWith('title', '  Write tests '))).toEqual(emptyForm);
  expect(source.create).toHaveBeenCalledExactlyOnceWith('Write tests');
  expect(revalidatePath).toHaveBeenCalledWith('/');
});

it('refuses an empty title and saves nothing', async () => {
  const state = await createTask(emptyForm, formWith('title', '  '));
  expect(state).toEqual({ problem: 'Enter a title.', title: '  ' });
  expect(source.create).not.toHaveBeenCalled();
});

it('completes the task that the form names', async () => {
  await completeTask(formWith('id', '7'));
  expect(source.complete).toHaveBeenCalledExactlyOnceWith('7');
  expect(revalidatePath).toHaveBeenCalledWith('/');
});
