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
/**
 * Whatever could become a link: addresses with and without https://, in any script, as numbers, other schemes such as
 * javascript:, Markdown links, and HTML. A bare name such as example.com passes: show answers as plain text.
 */
const LINK = [
  /[a-z][a-z\d+.-]{0,20}:\/\/|\/\/[^\s/]|\bwww\./iu,
  /\b(?:javascript|vbscript|data|file|mailto|tel|sms):/iu,
  /[^\s.]\.[^\s\d.][^\s/?#]{0,260}(?:[/?#]|:\d)/u, // says what a name is not, so that no script is forgotten
  /\d{1,3}(?:\.\d{1,3}){3}(?=[/?#]|:\d)|\[[\da-f]*:[\da-f:.]*\]/iu,
  /\]\s?[([:]|<[a-z!/]/iu,
];
/** Compared without invisible signs, and with the other signs that browsers read as a dot or a slash. */
function hasLink(text: string): boolean {
  const bare = text
    .normalize('NFKC')
    .replace(/[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, '')
    .replace(/[\u3002\uFF61]/g, '.')
    .replaceAll('\\', '/');
  return LINK.some((pattern) => pattern.test(bare));
}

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
