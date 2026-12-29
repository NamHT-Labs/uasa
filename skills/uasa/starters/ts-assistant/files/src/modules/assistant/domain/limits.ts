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

// `used` already contains what is about to happen, so that many questions at once cannot slip through together.
export function checkQuestions(used: Usage, perDay: Usage): void {
  if (used.questions > perDay.questions) throw limitReached();
}

export function checkTokens(used: Usage, perDay: Usage): void {
  if (used.tokens > perDay.tokens) throw limitReached();
}

const limitReached = () =>
  new AppError('limited', 'daily_limit_reached', 'The limit for today is reached. Try again tomorrow.');
