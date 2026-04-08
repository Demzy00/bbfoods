'use client';

import { Button } from '@/components/ui/button';

export default function ProductsError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h2 className="text-2xl font-bold text-gray-900">Failed to load menu</h2>
      <p className="text-gray-500">{error.message}</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
