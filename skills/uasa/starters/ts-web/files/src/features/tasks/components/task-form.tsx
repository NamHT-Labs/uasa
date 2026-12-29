'use client';

import { useActionState } from 'react';
import { Button } from '@/shared/ui/button.tsx';
import { emptyForm, type FormState } from '../domain/task.ts';

type Props = { action: (previous: FormState, form: FormData) => Promise<FormState> };

export function TaskForm({ action }: Props) {
  const [{ problem, title }, submit, pending] = useActionState(action, emptyForm);

  return (
    <form action={submit} className="mb-8">
      <label htmlFor="title" className="mb-1 block font-medium">
        New task
      </label>
      <div className="flex gap-2">
        <input
          id="title"
          name="title"
          autoComplete="off"
          // React resets the form after an action; the default brings a rejected text back.
          defaultValue={title}
          readOnly={pending}
          aria-invalid={problem !== null}
          aria-describedby={problem ? 'title-problem' : undefined}
          className="min-w-0 flex-1 rounded-md border border-line bg-white px-3 py-2"
        />
        <Button type="submit" disabled={pending}>
          Add
        </Button>
      </div>
      {problem && (
        <p id="title-problem" role="alert" className="mt-1 text-sm text-danger">
          {problem}
        </p>
      )}
    </form>
  );
}
