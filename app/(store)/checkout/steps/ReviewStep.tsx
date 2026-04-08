'use client';

import { useCartStore } from '@/lib/store/cart';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { useState } from 'react';

interface Props {
  deliveryData: Record<string, unknown>;
  onBack: () => void;
  onNext: (orderId: string) => void;
}

export function ReviewStep({ deliveryData, onBack, onNext }: Props) {
  const { items, subtotal, total, couponCode, couponDiscount } = useCartStore();
  const deliveryFee = Number(deliveryData.delivery_fee ?? 0);
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function placeOrder() {
    setIsPlacing(true);
    setError(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryData,
          items,
          subtotal: subtotal(),
          couponCode,
          couponDiscount,
          deliveryFee,
          total: total(deliveryFee),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to place order');
      }

      const { orderId } = await res.json();
      onNext(orderId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsPlacing(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Review Your Order</h2>

      {/* Items */}
      <div className="divide-y rounded-xl border border-gray-200">
        {items.map((item) => (
          <div key={item.cartItemId} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-gray-900">{item.productName}</p>
              <p className="text-sm text-gray-500">
                {item.size} × {item.quantity}
              </p>
              {item.modifiers.map((m) => (
                <p key={m.id} className="text-xs text-gray-400">
                  + {m.name} ({formatCurrency(m.priceDelta)})
                </p>
              ))}
            </div>
            <span className="font-semibold text-gray-900">
              {formatCurrency(item.unitPrice * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span>{formatCurrency(subtotal())}</span>
        </div>
        {couponDiscount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Coupon ({couponCode})</span>
            <span>-{formatCurrency(couponDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-600">Delivery</span>
          <span>{formatCurrency(deliveryFee)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-bold">
          <span>Total</span>
          <span className="text-orange-600">{formatCurrency(total(deliveryFee))}</span>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={placeOrder} disabled={isPlacing} className="flex-1">
          {isPlacing ? 'Placing order…' : 'Confirm & Pay'}
        </Button>
      </div>
    </div>
  );
}
