'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ProductError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h2 className="text-2xl font-bold">Could not load this product</h2>
      <div className="flex gap-3">
        <Button variant="outline" onClick={reset}>Try again</Button>
        <Button asChild><Link href="/products">Back to menu</Link></Button>
      </div>
    </div>
  );
}
