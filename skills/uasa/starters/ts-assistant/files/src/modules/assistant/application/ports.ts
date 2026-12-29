import type { Draft, Passage } from '../domain/answer.ts';
import type { Usage } from '../domain/limits.ts';

/** Finds passages this user may read. What is not returned here cannot leak, whatever the model does. */
export interface Library {
  search(user: string, question: string): Promise<Passage[]>;
}

/** `draft` is null if the model refused or its reply had no usable form. The tokens were used all the same. */
export type Reply = Readonly<{ draft: Draft | null; tokens: number }>;

export interface LanguageModel {
  readonly name: string;
  /** The most this question can use. It is reserved before the call. */
  mostTokens(question: string, passages: readonly Passage[]): number;
  /** Throws an AppError of the kind `unavailable` if the provider refused the call, so that nothing was used. */
  draft(question: string, passages: readonly Passage[]): Promise<Reply>;
}

export interface UsageStore {
  /** Adds and returns the new total of this user for this day, in one step. The day can be yesterday; tokens can be given back. */
  add(user: string, day: string, usage: Usage): Promise<Usage>;
}

/** What is worth knowing about a question, without the question. */
export type Record = Readonly<{ user: string; model: string; outcome: string; tokens: number; ms: number }>;
export type Recorder = (record: Record) => void;
export type Clock = () => Date;
