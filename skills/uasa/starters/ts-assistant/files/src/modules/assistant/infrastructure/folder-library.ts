import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Library } from '../application/ports.ts';
import type { Passage } from '../domain/answer.ts';
import { wordsOf } from './words.ts';

const MAX_PASSAGES = 5;
const MAX_PASSAGE_LENGTH = 4000; // what a question can cost depends on it
type Entry = { passage: Passage; words: Set<string> };

/**
 * Markdown files, cut at their headings, found by words. `everyone/` is for all, `only/<user>/` for one person.
 * Enough for some hundred pages. Measure in the evals whether the right passages are found before you replace it.
 */
export class FolderLibrary implements Library {
  readonly #everyone: Entry[];
  readonly #own = new Map<string, Entry[]>();

  constructor(folder: string) {
    if (!existsSync(folder)) throw new Error(`There are no documents: ${resolve(folder)} does not exist.`);
    this.#everyone = read(folder, 'everyone');
    const only = join(folder, 'only');
    if (!existsSync(only)) return;
    for (const user of readdirSync(only)) this.#own.set(user, read(folder, join('only', user)));
  }

  search(user: string, question: string): Promise<Passage[]> {
    const entries = [...this.#everyone, ...(this.#own.get(user) ?? [])];
    const wanted = [...new Set(wordsOf(question))].map((word) => {
      const holders = entries.filter(({ words }) => words.has(word)).length;
      return { word, weight: holders === 0 ? 0 : Math.log(1 + entries.length / holders) }; // rare words say more
    });
    const found = entries
      .map(({ passage, words }) => ({
        passage,
        score: wanted.reduce((sum, { word, weight }) => sum + (words.has(word) ? weight : 0), 0),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);
    return Promise.resolve(found.slice(0, MAX_PASSAGES).map(({ passage }) => passage));
  }
}

function read(folder: string, part: string): Entry[] {
  const path = join(folder, part);
  if (!existsSync(path)) return [];
  return readdirSync(path)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .flatMap((file) =>
      readFileSync(join(path, file), 'utf8')
        .split(/^(?=#{1,6} )/m)
        .map((text) => text.trim())
        .filter((text) => text.includes('\n'))
        .map((text) => {
          const heading = text.slice(0, text.indexOf('\n')).replace(/^#+\s*/, '');
          return {
            passage: { source: `${file}: ${heading}`, text: text.slice(0, MAX_PASSAGE_LENGTH) },
            words: new Set(wordsOf(text.slice(0, MAX_PASSAGE_LENGTH))),
          };
        }),
    );
}
