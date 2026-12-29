import { AppError } from '../../../shared/app-error.ts';
import { completeTask, createTask, type Task } from '../domain/task.ts';
import type { Clock, IdGenerator, TaskRepository } from './ports.ts';

export type TaskServiceDependencies = { tasks: TaskRepository; now: Clock; newId: IdGenerator };

export class TaskService {
  readonly #tasks: TaskRepository;
  readonly #now: Clock;
  readonly #newId: IdGenerator;

  constructor({ tasks, now, newId }: TaskServiceDependencies) {
    this.#tasks = tasks;
    this.#now = now;
    this.#newId = newId;
  }

  async create(title: string): Promise<Task> {
    const task = createTask({ id: this.#newId(), title, now: this.#now() });
    await this.#tasks.save(task);
    return task;
  }

  async complete(id: string): Promise<Task> {
    const task = await this.#tasks.findById(id);
    if (!task) throw new AppError('not_found', 'task_not_found', 'There is no such task.');
    const completed = completeTask(task, this.#now());
    await this.#tasks.save(completed);
    return completed;
  }

  list(): Promise<Task[]> {
    return this.#tasks.list();
  }
}
