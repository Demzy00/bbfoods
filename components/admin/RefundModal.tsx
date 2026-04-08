'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { refundSchema, type RefundFormValues } from '@/lib/validations/order';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';

interface Props {
  orderId: string;
  paystackRef: string;
  maxRefundable: number;
}

export function RefundModal({ orderId, paystackRef, maxRefundable }: Props) {
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RefundFormValues>({
    resolver: zodResolver(refundSchema),
  });

  async function onSubmit(data: RefundFormValues) {
    setServerError(null);
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      setServerError(err.error ?? 'Refund failed');
      return;
    }

    setSuccess(true);
    setOpen(false);
  }

  if (success) {
    return (
      <div className="rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
        Refund initiated successfully.
      </div>
    );
  }

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Issue Refund
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Issue Refund</h2>
            <p className="text-sm text-gray-500">
              Max refundable: {formatCurrency(maxRefundable)}
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount (₦)</label>
                <Input
                  type="number"
                  step="0.01"
                  max={maxRefundable}
                  {...register('amount', { valueAsNumber: true })}
                />
                {errors.amount && (
                  <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Reason</label>
                <Input {...register('reason')} placeholder="Customer requested refund" />
                {errors.reason && (
                  <p className="mt-1 text-xs text-red-500">{errors.reason.message}</p>
                )}
              </div>

              {serverError && (
                <p className="text-sm text-red-500">{serverError}</p>
              )}

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="destructive" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Processing…' : 'Confirm Refund'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
