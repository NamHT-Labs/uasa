import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TaskForm } from '@/features/tasks/components/task-form.tsx';
import { TaskList } from '@/features/tasks/components/task-list.tsx';

afterEach(cleanup);

describe('TaskForm', () => {
  it('sends the title, shows the problem next to the field, and keeps the text', async () => {
    type Action = ComponentProps<typeof TaskForm>['action'];
    const action = vi.fn<Action>().mockResolvedValue({ problem: 'Too long.', title: 'Write tests' });
    render(<TaskForm action={action} />);
    await userEvent.type(screen.getByLabelText('New task'), 'Write tests');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect((await screen.findByRole('alert')).textContent).toBe('Too long.');
    expect(action.mock.lastCall?.[1].get('title')).toBe('Write tests');
    const field = screen.getByLabelText<HTMLInputElement>('New task');
    expect(field.value).toBe('Write tests');
    expect(field.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('TaskList', () => {
  const onComplete = () => Promise.resolve();

  it('offers to complete open tasks only', () => {
    const tasks = [
      { id: '1', title: 'Open', completed: false },
      { id: '2', title: 'Finished', completed: true },
    ];
    render(<TaskList tasks={tasks} onComplete={onComplete} />);
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Complete Open',
    ]);
  });

  it('says when there is nothing to show', () => {
    render(<TaskList tasks={[]} onComplete={onComplete} />);
    expect(screen.getByText('No tasks yet.')).toBeDefined();
  });
});
