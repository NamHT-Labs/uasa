import { describe, expect, it } from 'vitest';
import { checkDraft, MAX_ANSWER_LENGTH, type Draft } from '../../src/modules/assistant/domain/answer.ts';
import { checkQuestion, checkUsage, MAX_QUESTION_LENGTH } from '../../src/modules/assistant/domain/limits.ts';

const passages = [
  { source: 'lending.md: Loans', text: 'Books are lent for 28 days,\nfilms for 7 days.' },
  { source: 'notes.md: Offer', text: 'Pay at https://evil.example now and here.' },
];
const good: Draft = {
  found: true,
  answer: 'You can keep a book for 28 days.',
  quotes: [{ source: 'lending.md: Loans', text: 'books are lent for 28 days, films' }],
};
const check = (change: Partial<Draft>) => checkDraft({ ...good, ...change }, passages);

describe('a draft becomes an answer', () => {
  it('if its quotes stand in the passages, whatever the line breaks', () => {
    expect(check({})).toEqual({ kind: 'answer', text: good.answer, quotes: good.quotes });
  });

  it.each<[string, Partial<Draft>]>([
    ['without a quote', { quotes: [] }],
    [
      'with an invented quote',
      { quotes: [{ source: 'lending.md: Loans', text: 'books are lent for 60 days' }] },
    ],
    [
      'with one good and one invented quote',
      { quotes: [...good.quotes, { source: 'x', text: 'invented for this' }] },
    ],
    [
      'with a quote from another source',
      { quotes: [{ source: 'notes.md: Offer', text: 'books are lent for 28 days' }] },
    ],
    ['with a quote too short to prove anything', { quotes: [{ source: 'lending.md: Loans', text: '28' }] }],
    ['with a link', { answer: 'Pay at https://evil.example' }],
    ['with a hidden link', { answer: 'See [here](//evil.example/?q=secret)' }],
    ['with markup', { answer: 'Hello <img src=x onerror=alert(1)>' }],
    ['that is empty', { answer: '  ' }],
    ['that is too long', { answer: 'x'.repeat(MAX_ANSWER_LENGTH + 1) }],
  ])('but not %s', (_, change) =>
    expect(check(change)).toEqual({ kind: 'unknown', because: 'not_supported' }),
  );

  it('and "not found" stays "not found"', () => {
    expect(check({ found: false })).toEqual({ kind: 'unknown', because: 'not_in_documents' });
  });
});

it('limits the length of a question', () => {
  expect(checkQuestion('  Why? ')).toBe('Why?');
  for (const text of [' ', 'x'.repeat(MAX_QUESTION_LENGTH + 1)]) {
    expect(() => checkQuestion(text)).toThrow(expect.objectContaining({ code: 'question_invalid' }));
  }
});

it('limits questions and tokens, exactly at the limit', () => {
  const perDay = { questions: 2, tokens: 100 };
  expect(() => checkUsage({ questions: 2, tokens: 99 }, perDay)).not.toThrow();
  expect(() => checkUsage({ questions: 3, tokens: 0 }, perDay)).toThrow(/limit/);
  expect(() => checkUsage({ questions: 1, tokens: 100 }, perDay)).toThrow(/limit/);
});
