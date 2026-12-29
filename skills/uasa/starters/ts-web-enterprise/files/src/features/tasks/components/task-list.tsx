import type { Task } from '../types/task.types.ts';

type Props = { tasks: Task[]; onComplete: (form: FormData) => Promise<void> };

export function TaskList({ tasks, onComplete }: Props) {
  if (tasks.length === 0) return <p className="text-muted">No tasks yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {tasks.map((task) => (
        <li key={task.id} className="flex items-center justify-between gap-4 py-3">
          <span className={`min-w-0 break-words ${task.completed ? 'text-muted line-through' : ''}`}>
            {task.title}
          </span>
          {task.completed ? (
            <span className="text-sm text-muted">Done</span>
          ) : (
            <form action={onComplete}>
              <input type="hidden" name="id" value={task.id} />
              <button className="text-accent underline" aria-label={`Complete ${task.title}`}>
                Complete
              </button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
