import type { ComponentProps } from 'react';

export function Button({ className = '', type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={`rounded-md bg-accent px-4 py-2 font-medium text-white disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}
