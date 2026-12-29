import { requireScopes, type McpServer } from '@modelcontextprotocol/server';
import { asToolResult, type Report } from '../../../shared/tool-result.ts';
import type { TaskService } from '../application/task-service.ts';
import { chosenTask, newTask, taskListView, taskView, toView } from './task.schemas.ts';

/**
 * The tools of this module. `user` comes from the token of this request, never from an argument: a model can be
 * talked into any argument.
 */
export function registerTaskTools(server: McpServer, tasks: TaskService, user: string, report: Report): void {
  server.registerTool(
    'list-tasks',
    {
      title: 'List my tasks',
      description: 'Lists the tasks of the current user, oldest first, at most 50.',
      outputSchema: taskListView,
      annotations: { readOnlyHint: true, openWorldHint: false },
      scopeChallenge: requireScopes('tasks:read'),
    },
    () => asToolResult(async () => ({ tasks: (await tasks.list(user)).map(toView) }), report),
  );

  server.registerTool(
    'create-task',
    {
      title: 'Create a task',
      description: 'Creates a task for the current user and returns it.',
      inputSchema: newTask,
      outputSchema: taskView,
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      scopeChallenge: requireScopes('tasks:write'),
    },
    ({ title }) => asToolResult(async () => toView(await tasks.create(user, title)), report),
  );

  server.registerTool(
    'complete-task',
    {
      title: 'Complete a task',
      description: 'Marks one task of the current user as completed. This cannot be undone.',
      inputSchema: chosenTask,
      outputSchema: taskView,
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
      scopeChallenge: requireScopes('tasks:write'),
    },
    ({ id }) => asToolResult(async () => toView(await tasks.complete(user, id)), report),
  );
}
