'use client';

import Link from 'next/link';
import { useCartStore } from '@/lib/store/cart';
import { CartItem } from '@/components/store/CartItem';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

export default function CartPage() {
  const { items, subtotal, clearCart } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="text-gray-500">Add something delicious to get started.</p>
        <Button asChild>
          <Link href="/products">Browse menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
        <button
          onClick={clearCart}
          className="text-sm text-red-500 hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <CartItem key={item.cartItemId} item={item} />
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-6 space-y-3">
        <div className="flex justify-between text-gray-700">
          <span>Subtotal</span>
          <span className="font-semibold">{formatCurrency(subtotal())}</span>
        </div>
        <p className="text-sm text-gray-400">Delivery fee calculated at checkout</p>
        <Button asChild className="w-full mt-4" size="lg">
          <Link href="/checkout">Proceed to checkout</Link>
        </Button>
      </div>
    </div>
  );
}
