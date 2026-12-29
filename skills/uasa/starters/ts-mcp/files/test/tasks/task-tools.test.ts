import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { InMemoryTaskRepository } from '../../src/modules/tasks/index.ts';
import { call, connect, testApp } from '../support/client.ts';

it('creates, lists and completes a task', async () => {
  const alice = await connect(testApp());
  const { data: created } = await call(alice, 'create-task', { title: ' Buy milk ' });
  expect(created).toMatchObject({ title: 'Buy milk', completedAt: null });
  expect((await call(alice, 'list-tasks')).data).toEqual({ tasks: [created] });

  const completed = await call(alice, 'complete-task', { id: created?.id });
  expect(completed.data?.completedAt).toEqual(expect.any(String));
  expect((await call(alice, 'complete-task', { id: created?.id })).error).toMatch(/^task_already_completed:/);
});

it('tells the model what to do about a mistake', async () => {
  const alice = await connect(testApp());
  expect((await call(alice, 'complete-task', { id: randomUUID() })).error).toMatch(/Use list-tasks/);
  expect((await call(alice, 'create-task', { title: '' })).error).toMatch(/title/);
  expect((await call(alice, 'complete-task', { id: "1' OR 1=1" })).error).toMatch(/id/);
});

it('describes every tool, and marks the one that cannot be undone', async () => {
  const { tools } = await (await connect(testApp())).listTools();
  expect(tools.map(({ name }) => name).sort()).toEqual(['complete-task', 'create-task', 'list-tasks']);
  for (const tool of tools) expect(tool.description?.length).toBeGreaterThan(20);
  expect(tools.find(({ name }) => name === 'complete-task')?.annotations?.destructiveHint).toBe(true);
});

it('keeps the reason of an unexpected failure to itself', async () => {
  const reported: unknown[] = [];
  const tasks = new InMemoryTaskRepository();
  tasks.list = () => Promise.reject(new Error('connect to db://admin:secret@10.0.0.5 failed'));
  const alice = await connect(testApp({ tasks, report: (error) => reported.push(error) }));
  expect((await call(alice, 'list-tasks')).error).toMatch(/^internal_error: (?!.*secret)/);
  expect(reported).toHaveLength(1);
});
