import { connection } from 'next/server';
import { completeTask, createTask } from './actions/task.actions.ts';
import { TaskForm } from './components/task-form.tsx';
import { TaskList } from './components/task-list.tsx';
import { toTask } from './mappers/task.mapper.ts';
import { taskService } from './services/task.service.ts';

/** Loads the data on the server and hands it, with the actions, to the components. */
export async function TaskBoard() {
  await connection(); // the list changes, so it is read for every request
  const tasks = (await taskService.list()).map(toTask);
  return (
    <>
      <TaskForm action={createTask} />
      <TaskList tasks={tasks} onComplete={completeTask} />
    </>
  );
}
