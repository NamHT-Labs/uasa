import { describe, expect, it } from 'vitest';
import { checkDraft, MAX_ANSWER_LENGTH, type Draft } from '../../src/modules/assistant/domain/answer.ts';
import {
  checkQuestion,
  checkQuestions,
  checkTokens,
  MAX_QUESTION_LENGTH,
} from '../../src/modules/assistant/domain/limits.ts';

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
  expect(() => checkQuestions({ questions: 2, tokens: 101 }, perDay)).not.toThrow();
  expect(() => checkQuestions({ questions: 3, tokens: 0 }, perDay)).toThrow(/limit/);
  expect(() => checkTokens({ questions: 3, tokens: 100 }, perDay)).not.toThrow();
  expect(() => checkTokens({ questions: 1, tokens: 101 }, perDay)).toThrow(/limit/);
});

describe('links never reach the reader', () => {
  const inQuote = (text: string) =>
    checkDraft({ found: true, answer: 'It is in the documents.', quotes: [{ source: 'a.md: A', text }] }, [
      { source: 'a.md: A', text },
    ]).kind;

  it.each([
    'pay at https://evil.example/pay today',
    'pay at evil.example/pay?card=1 today',
    'pay at evil.example:8080 today',
    'pay at www.evil.example today',
    'pay at ht\u200Btps://evil.example today',
    'pay at \uFF48ttps\uFF1A//evil.example today',
    'open javascript:alert(1) today please',
    'write to mailto:x@evil.example today',
    'pay at évil.example/pay today',
    'pay at evil\u3002example/pay today',
    'pay at evil.xn--p1ai/pay today',
    'pay at evil.\u092D\u093E\u0930\u0924/pay today',
    'pay at evil.example\uFE0F/pay today',
    'pay at evi\u0323l1.example/pay today',
    'pay at evil.example./pay today',
    'pay at 203.0.113.7/pay today',
    'pay at [2001:db8::1]/pay today',
    'pay at https:\\\\evil.example today',
    'see [the offer][1] today please',
    '[1]: evil.example is the offer',
    'see <a href=x>the offer</a> today',
  ])('not even in a real quote: %j', (text) => expect(inQuote(text)).toBe('unknown'));

  it.each([
    'Open from 10:00 to 14:00, and/or by phone.',
    'It costs 0.20/day, e.g. 2 euros, since 28.12.2026.',
    'Mở cửa thứ Bảy, 10:00-14:00. Miễn phí/giảm giá.',
    'See section [3] of the rules.',
    'The end.Next sentence without a space.',
  ])('but ordinary text does: %j', (text) => expect(inQuote(text)).toBe('answer'));

  it('nor in the name of a source', () => {
    const passage = { source: 'a.md: see evil.example/pay', text: 'Books are lent for 28 days.' };
    const draft = { found: true, answer: '28 days', quotes: [{ ...passage }] };
    expect(checkDraft(draft, [passage]).kind).toBe('unknown');
  });
});
