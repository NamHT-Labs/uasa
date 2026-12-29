import type { UsageStore } from '../application/ports.ts';
import type { Usage } from '../domain/limits.ts';

/** For tests and a single process. With several processes, each would count for itself: use a shared store. */
export class InMemoryUsageStore implements UsageStore {
  #day = '';
  readonly #totals = new Map<string, Usage>();

  add(user: string, day: string, { questions, tokens }: Usage): Promise<Usage> {
    if (day > this.#day) {
      this.#day = day;
      this.#totals.clear();
    }
    const before = this.#totals.get(user) ?? { questions: 0, tokens: 0 };
    const total = { questions: before.questions + questions, tokens: before.tokens + tokens };
    this.#totals.set(user, total);
    return Promise.resolve(total);
  }
}
