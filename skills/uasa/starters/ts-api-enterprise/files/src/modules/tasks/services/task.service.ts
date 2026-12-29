import { AppError } from '../../../common/errors/app-error.ts';
import { TASK_ERRORS } from '../constants/task.constants.ts';
import { completeTask, createTask, type Task } from '../entities/task.entity.ts';
import type { TaskRepository } from '../repositories/task.repository.ts';
import { validTitle } from '../validators/task.validator.ts';

export type TaskServiceDependencies = { tasks: TaskRepository; now: () => Date; newId: () => string };

export class TaskService {
  readonly #tasks: TaskRepository;
  readonly #now: () => Date;
  readonly #newId: () => string;

  constructor({ tasks, now, newId }: TaskServiceDependencies) {
    this.#tasks = tasks;
    this.#now = now;
    this.#newId = newId;
  }

  async create(title: string): Promise<Task> {
    const task = createTask({ id: this.#newId(), title: validTitle(title), now: this.#now() });
    await this.#tasks.save(task);
    return task;
  }

  async complete(id: string): Promise<Task> {
    const task = await this.#tasks.findById(id);
    if (!task) throw new AppError('not_found', TASK_ERRORS.notFound, 'There is no such task.');
    const completed = completeTask(task, this.#now());
    await this.#tasks.save(completed);
    return completed;
  }

  list(): Promise<Task[]> {
    return this.#tasks.list();
  }
}
