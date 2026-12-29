export type Task = Readonly<{ id: string; title: string; completed: boolean }>;

/** What a form shows after it was sent: the problem, and the text to go on with. */
export type FormState = { problem: string | null; title: string };

export const emptyForm: FormState = { problem: null, title: '' };
