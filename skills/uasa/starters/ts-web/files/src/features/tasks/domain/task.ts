export const MAX_TITLE_LENGTH = 200;

export type Task = Readonly<{ id: string; title: string; completed: boolean }>;

/** What a form shows after it was sent: the problem, and the text to go on with. */
export type FormState = { problem: string | null; title: string };

export const emptyForm: FormState = { problem: null, title: '' };

export type TitleResult = { ok: true; title: string } | { ok: false; problem: string };

export function parseTitle(input: unknown): TitleResult {
  const title = typeof input === 'string' ? input.trim() : '';
  if (!title) return { ok: false, problem: 'Enter a title.' };
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, problem: `Use at most ${MAX_TITLE_LENGTH} characters.` };
  }
  return { ok: true, title };
}
