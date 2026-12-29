import { useActionState } from 'react';
import { emptyForm, type FormState } from '../types/task.types.ts';

export type CreateTaskAction = (previous: FormState, form: FormData) => Promise<FormState>;

/** State of the form for a new task. The action comes from the caller, so that a test can give its own. */
export function useTaskForm(action: CreateTaskAction) {
  const [state, submit, pending] = useActionState(action, emptyForm);
  return { ...state, submit, pending };
}
