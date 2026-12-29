import { AppError } from '../../../shared/app-error.ts';
import { completeTask, createTask, type Task } from '../domain/task.ts';
import type { Clock, IdGenerator, TaskRepository } from './ports.ts';

/** A model reads the whole list, so it is short. */
export const MAX_LISTED = 50;

export type TaskServiceDependencies = { tasks: TaskRepository; now: Clock; newId: IdGenerator };

/** `user` is always the person the token was issued for. */
export class TaskService {
  readonly #tasks: TaskRepository;
  readonly #now: Clock;
  readonly #newId: IdGenerator;

  constructor({ tasks, now, newId }: TaskServiceDependencies) {
    this.#tasks = tasks;
    this.#now = now;
    this.#newId = newId;
  }

  async create(user: string, title: string): Promise<Task> {
    const task = createTask({ id: this.#newId(), owner: user, title, now: this.#now() });
    await this.#tasks.save(task);
    return task;
  }

  /** The task of somebody else is answered like one that does not exist, so that nobody can search for ids. */
  async complete(user: string, id: string): Promise<Task> {
    const task = await this.#tasks.findById(user, id);
    if (!task) {
      throw new AppError('not_found', 'task_not_found', 'There is no such task. Use list-tasks for the ids.');
    }
    const completed = completeTask(task, this.#now());
    await this.#tasks.save(completed);
    return completed;
  }

  list(user: string): Promise<Task[]> {
    return this.#tasks.list(user, MAX_LISTED);
  }
}
