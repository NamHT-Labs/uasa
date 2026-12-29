import { AppError } from '../../../shared/app-error.ts';

export const MAX_QUESTION_LENGTH = 1000;

export type Usage = Readonly<{ questions: number; tokens: number }>;

export function checkQuestion(text: string): string {
  const question = text.trim();
  if (question.length === 0 || question.length > MAX_QUESTION_LENGTH) {
    throw new AppError(
      'invalid',
      'question_invalid',
      `A question has 1 to ${MAX_QUESTION_LENGTH} characters.`,
    );
  }
  return question;
}

/** `used` already counts this question, so that many questions at the same moment cannot slip through together. */
export function checkUsage(used: Usage, perDay: Usage): void {
  if (used.questions > perDay.questions || used.tokens >= perDay.tokens) {
    throw new AppError(
      'limited',
      'daily_limit_reached',
      'The limit for today is reached. Try again tomorrow.',
    );
  }
}
