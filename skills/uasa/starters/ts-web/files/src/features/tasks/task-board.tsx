import { connection } from 'next/server';
import { completeTask, createTask } from './actions.ts';
import { TaskForm } from './components/task-form.tsx';
import { TaskList } from './components/task-list.tsx';
import { taskSource } from './data/task-source.ts';

/** Loads the data on the server and hands it, with the actions, to the components. */
export async function TaskBoard() {
  await connection(); // the list changes, so it is read for every request
  return (
    <>
      <TaskForm action={createTask} />
      <TaskList tasks={await taskSource.list()} onComplete={completeTask} />
    </>
  );
}
