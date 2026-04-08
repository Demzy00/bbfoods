'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store/cart';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface Props {
  orderId: string;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

export function PaymentStep({ orderId }: Props) {
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load Paystack inline script
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    document.body.appendChild(script);

    script.onload = initPayment;

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  async function initPayment() {
    try {
      const res = await fetch('/api/checkout/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });

      if (!res.ok) throw new Error('Failed to initialize payment');

      const { access_code, reference, email, amount } = await res.json();

      if (!window.PaystackPop) {
        throw new Error('Paystack script did not load');
      }

      const handler = window.PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
        email,
        amount, // in kobo
        ref: reference,
        access_code,
        onClose() {
          setError('Payment was cancelled. Your order is still saved.');
        },
        callback(response: { reference: string }) {
          // Webhook handles the DB update; just redirect
          clearCart();
          router.push(`/checkout/confirmation?ref=${response.reference}`);
        },
      });

      handler.openIframe();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment initialization failed');
    }
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-700">{error}</p>
        <button
          className="mt-4 text-sm text-red-500 underline"
          onClick={() => router.push(`/account/orders`)}
        >
          View my orders
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-4">
      <LoadingSpinner />
      <p className="text-gray-500">Opening secure payment…</p>
    </div>
  );
}
