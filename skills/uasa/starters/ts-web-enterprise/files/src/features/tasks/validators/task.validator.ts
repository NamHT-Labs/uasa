import { trimmed } from '../../../common/utils/text.utils.ts';
import { MAX_TITLE_LENGTH } from '../constants/task.constants.ts';

export type TitleResult = { ok: true; title: string } | { ok: false; problem: string };

export function parseTitle(input: unknown): TitleResult {
  const title = trimmed(input);
  if (!title) return { ok: false, problem: 'Enter a title.' };
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, problem: `Use at most ${MAX_TITLE_LENGTH} characters.` };
  }
  return { ok: true, title };
}
