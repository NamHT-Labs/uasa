import { AppError } from '../../../common/errors/app-error.ts';
import { trimmed } from '../../../common/utils/text.utils.ts';
import { MAX_TITLE_LENGTH, TASK_ERRORS } from '../constants/task.constants.ts';

/** Rules about input that the business sets. The shape of a request is checked by its DTO. */
export function validTitle(input: string): string {
  const title = trimmed(input);
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) {
    throw new AppError(
      'invalid',
      TASK_ERRORS.titleInvalid,
      `A title has 1 to ${MAX_TITLE_LENGTH} characters.`,
    );
  }
  return title;
}
