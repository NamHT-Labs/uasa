/** Only what at least two places need, or what has nothing to do with the business. */
export const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
