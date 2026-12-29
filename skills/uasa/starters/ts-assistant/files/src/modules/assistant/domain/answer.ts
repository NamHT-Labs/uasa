/** A piece of a document that was found for a question. */
export type Passage = Readonly<{ source: string; text: string }>;
export type Quote = Readonly<{ source: string; text: string }>;

/** What a model proposes. It is text from a stranger until `checkDraft` has looked at it. */
export type Draft = Readonly<{ found: boolean; answer: string; quotes: readonly Quote[] }>;

export type Answer =
  | Readonly<{ kind: 'answer'; text: string; quotes: readonly Quote[] }>
  | Readonly<{
      kind: 'unknown';
      because: 'nothing_found' | 'not_in_documents' | 'not_supported' | 'no_reply';
    }>;

export const MAX_ANSWER_LENGTH = 1500;
const MIN_QUOTE_LENGTH = 12;
/** Addresses with and without https://, other schemes such as javascript:, Markdown links, and HTML. */
const LINK =
  /[a-z][a-z\d+.-]{0,20}:\/\/|\b(?:javascript|vbscript|data|file|mailto|tel|sms):|\/\/\w|\bwww\.|(?:[a-z\d-]{1,63}\.)[a-z]{2,24}(?=[/?#]|:\d)|\]\s?[([]|<[a-z!/]/i;
const hasLink = (text: string) => LINK.test(text.normalize('NFKC').replace(/\p{Cf}/gu, '')); // no invisible signs

const plain = (text: string) => text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Lets a draft through only if every quote really stands in the passage it names. Links and markup never pass, also
 * not in a quote: they are how a hidden instruction would lead a reader away or send data out.
 * This proves where an answer comes from. Whether it follows from the quotes, only the evals can tell.
 */
export function checkDraft(draft: Draft, passages: readonly Passage[]): Answer {
  if (!draft.found) return { kind: 'unknown', because: 'not_in_documents' };
  const text = draft.answer.trim();
  const isQuoted = ({ source, text: quote }: Quote) =>
    quote.trim().length >= MIN_QUOTE_LENGTH &&
    passages.some((passage) => passage.source === source && plain(passage.text).includes(plain(quote)));

  if (text === '' || text.length > MAX_ANSWER_LENGTH || hasLink(text)) return unsupported;
  if (draft.quotes.length === 0 || !draft.quotes.every(isQuoted)) return unsupported;
  if (draft.quotes.some((quote) => hasLink(quote.text) || hasLink(quote.source))) return unsupported;
  return { kind: 'answer', text, quotes: draft.quotes };
}

const unsupported: Answer = { kind: 'unknown', because: 'not_supported' };
