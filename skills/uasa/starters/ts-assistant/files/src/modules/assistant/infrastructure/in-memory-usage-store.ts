import type { UsageStore } from '../application/ports.ts';
import type { Usage } from '../domain/limits.ts';

/** For tests and a single process. With several processes, each would count for itself: use a shared store. */
export class InMemoryUsageStore implements UsageStore {
  readonly #days = new Map<string, Map<string, Usage>>();

  add(user: string, day: string, { questions, tokens }: Usage): Promise<Usage> {
    const totals = this.#days.get(day) ?? new Map<string, Usage>();
    const before = totals.get(user) ?? { questions: 0, tokens: 0 };
    const total = { questions: before.questions + questions, tokens: before.tokens + tokens };
    this.#days.set(day, totals.set(user, total));
    // The day before stays: a question from before midnight gives its tokens back after it, to its own day.
    for (const old of [...this.#days.keys()].sort().slice(0, -2)) this.#days.delete(old);
    return Promise.resolve(total);
  }
}
