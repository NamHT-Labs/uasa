import type { CreateTaskBody } from '@{{name}}/contracts';
import { errorResponse, taskListResponse } from '@{{name}}/contracts';
import type { Task } from '../domain/task.ts';
import type { TaskSource } from './task-source.ts';

const TIMEOUT_MS = 5000;

/** Reads and changes tasks through the API. Every answer is checked against the contract. */
export class ApiTaskSource implements TaskSource {
  readonly #url: string;
  readonly #fetch: typeof fetch;

  constructor(url: string, fetcher: typeof fetch = fetch) {
    this.#url = url;
    this.#fetch = fetcher;
  }

  async list(): Promise<Task[]> {
    const response = await this.#send('GET', '/tasks');
    if (!response.ok) throw await failure(response);
    const { items } = taskListResponse.parse(await response.json());
    return items.map(({ id, title, completedAt }) => ({ id, title, completed: completedAt !== null }));
  }

  async create(title: string): Promise<void> {
    const response = await this.#send('POST', '/tasks', { title } satisfies CreateTaskBody);
    if (!response.ok) throw await failure(response);
  }

  async complete(id: string): Promise<void> {
    const response = await this.#send('POST', `/tasks/${encodeURIComponent(id)}/complete`);
    // Someone else was faster: the task is completed, which is what the user wanted.
    if (!response.ok && response.status !== 409) throw await failure(response);
  }

  #send(method: string, path: string, body?: object): Promise<Response> {
    return this.#fetch(`${this.#url}${path}`, {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body && { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }),
    });
  }
}

async function failure(response: Response): Promise<Error> {
  const body = errorResponse.safeParse(await response.json().catch(() => null));
  const code = body.success ? body.data.error.code : 'unreadable';
  return new Error(`The API answered ${response.status}: ${code}`);
}
