import type { LanguageModel, Reply } from '../application/ports.ts';
import type { Passage } from '../domain/answer.ts';
import { wordsOf } from './words.ts';

/**
 * No model at all: the sentence that shares most words with the question. It costs nothing, and it is the measure
 * for every model: one that is not clearly better in the evals is not worth its price.
 */
export class SearchOnlyModel implements LanguageModel {
  readonly name = 'search-only';

  mostTokens(): number {
    return 0;
  }

  draft(question: string, passages: readonly Passage[]): Promise<Reply> {
    const wanted = new Set(wordsOf(question));
    const sentences = passages.flatMap(({ source, text }) =>
      text
        .split(/(?<=[.!?])\s+|\n+/)
        .map((sentence) => ({ source, text: sentence.replace(/^[#*-]+\s*/, '').trim() })),
    );
    const score = (text: string) => new Set(wordsOf(text).filter((word) => wanted.has(word))).size;
    const [best] = sentences.sort((a, b) => score(b.text) - score(a.text));
    const found = best !== undefined && score(best.text) >= 2;
    const draft = found
      ? { found, answer: best.text, quotes: [best] }
      : { found: false, answer: '', quotes: [] };
    return Promise.resolve({ draft, tokens: 0 });
  }
}
