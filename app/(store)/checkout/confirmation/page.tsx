import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface PageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function ConfirmationPage({ searchParams }: PageProps) {
  const { ref } = await searchParams;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center px-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
        <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Order Confirmed!</h1>
        <p className="mt-2 text-gray-500">
          Thank you for your order. We&apos;re preparing your meal now.
        </p>
        {ref && (
          <p className="mt-1 text-sm text-gray-400">
            Reference: <span className="font-mono font-medium">{ref}</span>
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/account/orders">Track order</Link>
        </Button>
        <Button asChild>
          <Link href="/products">Order more</Link>
        </Button>
      </div>
    </div>
  );
}
