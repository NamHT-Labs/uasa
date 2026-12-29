'use client';

import { Button } from '@/common/components/ui/button.tsx';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">This page could not be loaded</h1>
      <Button onClick={reset}>Try again</Button>
    </>
  );
}
