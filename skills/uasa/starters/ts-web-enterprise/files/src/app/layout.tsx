import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '{{nameTitle}}',
    template: '%s | {{nameTitle}}',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-xl px-4 py-12">{children}</main>
      </body>
    </html>
  );
}
