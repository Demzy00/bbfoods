'use client';

import Image from 'next/image';
import { useCartStore, type CartItem as CartItemType } from '@/lib/store/cart';
import { formatCurrency } from '@/lib/utils';
import { Minus, Plus, Trash2 } from 'lucide-react';

interface Props {
  item: CartItemType;
  compact?: boolean;
}

export function CartItem({ item, compact = false }: Props) {
  const { updateQuantity, removeItem } = useCartStore();

  const linePrice =
    (item.unitPrice +
      item.modifiers.reduce((s, m) => s + m.priceDelta, 0) +
      (item.mealDeal?.priceDelta ?? 0)) *
    item.quantity;

  return (
    <div className="flex gap-3">
      {/* Thumbnail */}
      {item.imageUrl && (
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
          <Image
            src={item.imageUrl}
            alt={item.productName}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-gray-900 leading-tight">
              {item.productName}
            </p>
            <p className="text-xs text-gray-400 capitalize">{item.size}</p>
            {item.modifiers.map((m) => (
              <p key={m.id} className="text-xs text-gray-400">
                + {m.name}
                {m.priceDelta > 0 && ` (${formatCurrency(m.priceDelta)})`}
              </p>
            ))}
            {item.mealDeal && (
              <p className="text-xs text-orange-500">+ {item.mealDeal.name}</p>
            )}
          </div>
          <p className="text-sm font-semibold text-gray-900 whitespace-nowrap">
            {formatCurrency(linePrice)}
          </p>
        </div>

        {/* Quantity controls */}
        <div className="mt-2 flex items-center gap-2">
          <button
            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition"
            aria-label="Increase quantity"
          >
            <Plus className="h-3 w-3" />
          </button>
          {!compact && (
            <button
              onClick={() => removeItem(item.cartItemId)}
              className="ml-auto text-red-400 hover:text-red-600 transition"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
