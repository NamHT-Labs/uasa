import type { CallToolResult } from '@modelcontextprotocol/server';
import { AppError } from './app-error.ts';

export type Report = (error: unknown) => void;

/**
 * Turns the outcome of a use case into an answer for the model. An expected failure tells it what to do next.
 * An unexpected one is reported here and stays vague there: its message could contain anything.
 */
export async function asToolResult(
  run: () => Promise<Record<string, unknown>>,
  report: Report,
): Promise<CallToolResult> {
  try {
    const result = await run();
    return { structuredContent: result, content: [{ type: 'text', text: JSON.stringify(result) }] };
  } catch (error) {
    if (error instanceof AppError) return failed(`${error.code}: ${error.message}`);
    report(error);
    return failed('internal_error: Something went wrong on the server. Trying again may help.');
  }
}

const failed = (text: string): CallToolResult => ({ isError: true, content: [{ type: 'text', text }] });
