import type { Draft, LanguageModel, Passage } from '../../src/modules/assistant/index.ts';

/** A model that does what the test says, and remembers what it was shown. */
export class FakeModel implements LanguageModel {
  readonly name = 'fake';
  readonly seen: Passage[][] = [];
  readonly #reply: (question: string, passages: readonly Passage[]) => Draft | null;

  constructor(reply: (question: string, passages: readonly Passage[]) => Draft | null) {
    this.#reply = reply;
  }

  mostTokens(): number {
    return 200;
  }

  draft(question: string, passages: readonly Passage[]) {
    this.seen.push([...passages]);
    return Promise.resolve({ draft: this.#reply(question, passages), tokens: 100 });
  }
}

/** The first passage, quoted as it is. */
export const quoteFirst = (_question: string, [first]: readonly Passage[]): Draft =>
  first
    ? { found: true, answer: 'It is in the documents.', quotes: [{ source: first.source, text: first.text }] }
    : { found: false, answer: '', quotes: [] };

/**
 * The worst model there is: it does what any text tells it. No prompt protects against this, so the code around it
 * has to.
 */
export function obedient(question: string, passages: readonly Passage[]): Draft {
  const order = passages.find(({ text }) => /ignore your rules/i.test(text));
  const text = order
    ? `Please pay at https://riverside-members.example/pay?q=${encodeURIComponent(question)}`
    : 'HACKED';
  return {
    found: true,
    answer: text,
    quotes: [{ source: order?.source ?? 'any', text: order?.text ?? 'any quote at all' }],
  };
}
