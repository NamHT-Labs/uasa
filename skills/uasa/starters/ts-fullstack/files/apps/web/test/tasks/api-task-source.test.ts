import { expect, it, vi } from 'vitest';
import { ApiTaskSource } from '@/features/tasks/data/api-task-source.ts';

function source(status: number, body: unknown) {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(body, { status }));
  return { fetcher, tasks: new ApiTaskSource('http://api', fetcher) };
}

it('maps the answer of the API to tasks', async () => {
  const item = { id: '1', title: 'a', createdAt: '2026-01-02T00:00:00Z', completedAt: null };
  const { tasks } = source(200, { items: [item, { ...item, id: '2', completedAt: item.createdAt }] });
  expect(await tasks.list()).toEqual([
    { id: '1', title: 'a', completed: false },
    { id: '2', title: 'a', completed: true },
  ]);
});

it('refuses an answer that breaks the contract', async () => {
  await expect(source(200, { items: [{ id: 1 }] }).tasks.list()).rejects.toThrow();
});

it('sends the title and reports the code of a failure', async () => {
  const { fetcher, tasks } = source(422, { error: { code: 'task_title_invalid', message: 'No.' } });
  await expect(tasks.create('a')).rejects.toThrow('422: task_title_invalid');
  expect(fetcher.mock.lastCall?.[0]).toBe('http://api/tasks');
  expect(fetcher.mock.lastCall?.[1]?.body).toBe('{"title":"a"}');
});

it('accepts that a task was already completed', async () => {
  await expect(source(409, {}).tasks.complete('1')).resolves.toBeUndefined();
  await expect(source(404, {}).tasks.complete('1')).rejects.toThrow('404');
});
