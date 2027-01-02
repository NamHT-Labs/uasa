import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app.ts';
import { taskListResponse, taskResponse } from '../../src/modules/tasks/http/task.schemas.ts';
import { errorResponse } from '../../src/shared/http/error-response.ts';

const post = (app: ReturnType<typeof buildApp>, url: string, payload?: object) =>
  app.inject({ method: 'POST', url, ...(payload && { payload }) });

describe('/tasks', () => {
  it('creates, lists and completes a task', async () => {
    const app = buildApp();
    const created = await post(app, '/tasks', { title: 'Write tests' });
    expect(created.statusCode).toBe(201);
    const task = taskResponse.parse(created.json());

    const completed = await post(app, `/tasks/${task.id}/complete`);
    expect(taskResponse.parse(completed.json()).completedAt).not.toBeNull();

    const list = await app.inject('/tasks');
    expect(taskListResponse.parse(list.json())).toEqual({ items: [completed.json()] });
  });

  it.each([
    ['a body without a title', '/tasks', {}, 400, 'invalid_request'],
    ['an empty title', '/tasks', { title: ' ' }, 422, 'task_title_invalid'],
    ['an id that is not a UUID', '/tasks/1/complete', undefined, 400, 'invalid_request'],
    ['an unknown task', `/tasks/${crypto.randomUUID()}/complete`, undefined, 404, 'task_not_found'],
    ['an unknown address', '/nothing', undefined, 404, 'route_not_found'],
  ])('answers %s with a stable error code', async (_case, url, payload, status, code) => {
    const response = await post(buildApp(), url, payload);
    expect(response.statusCode).toBe(status);
    expect(errorResponse.parse(response.json())).toMatchObject({ error: { code } });
  });

  it('does not complete a task twice', async () => {
    const app = buildApp();
    const { id } = taskResponse.parse((await post(app, '/tasks', { title: 'x' })).json());
    await post(app, `/tasks/${id}/complete`);
    expect((await post(app, `/tasks/${id}/complete`)).statusCode).toBe(409);
  });
});
