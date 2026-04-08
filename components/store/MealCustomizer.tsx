'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/store/cart';
import { useCartSidebar } from './CartSidebar';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { SelectedModifier } from '@/lib/store/cart';

interface Modifier {
  id: string;
  name: string;
  price_delta: number;
  is_available: boolean;
}

interface ModifierGroup {
  id: string;
  name: string;
  modifier_type: string;
  is_required: boolean;
  min_select: number;
  max_select: number;
  modifiers: Modifier[];
}

interface Sku {
  id: string;
  size: 'small' | 'medium' | 'large' | 'family';
  price: number;
  stock_quantity: number;
  is_available: boolean;
}

interface Props {
  product: {
    id: string;
    name: string;
    slug: string;
  };
  skus: Sku[];
  modifierGroups: ModifierGroup[];
}

export function MealCustomizer({ product, skus, modifierGroups }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const { open } = useCartSidebar();

  const availableSkus = skus.filter((s) => s.is_available && s.stock_quantity > 0);
  const [selectedSkuId, setSelectedSkuId] = useState(availableSkus[0]?.id ?? '');
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, SelectedModifier[]>>({});
  const [quantity, setQuantity] = useState(1);

  const selectedSku = skus.find((s) => s.id === selectedSkuId);

  function toggleModifier(group: ModifierGroup, mod: Modifier) {
    setSelectedModifiers((prev) => {
      const current = prev[group.id] ?? [];
      const exists = current.find((m) => m.id === mod.id);

      if (exists) {
        return { ...prev, [group.id]: current.filter((m) => m.id !== mod.id) };
      }

      // Enforce max_select
      if (current.length >= group.max_select) {
        return { ...prev, [group.id]: [...current.slice(1), { id: mod.id, name: mod.name, priceDelta: mod.price_delta }] };
      }

      return { ...prev, [group.id]: [...current, { id: mod.id, name: mod.name, priceDelta: mod.price_delta }] };
    });
  }

  function handleAddToCart() {
    if (!selectedSku) return;

    const allModifiers = Object.values(selectedModifiers).flat();

    addItem({
      productId: product.id,
      skuId: selectedSku.id,
      productName: product.name,
      skuCode: `${product.id}-${selectedSku.size}`,
      size: selectedSku.size,
      unitPrice: selectedSku.price,
      quantity,
      modifiers: allModifiers,
      mealDeal: null,
      imageUrl: '',
      slug: product.slug,
    });

    open();
  }

  if (availableSkus.length === 0) {
    return (
      <div className="mt-6 rounded-xl bg-gray-100 p-4 text-center text-gray-500">
        Currently out of stock
      </div>
    );
  }

  const modifierTotal = Object.values(selectedModifiers)
    .flat()
    .reduce((s, m) => s + m.priceDelta, 0);

  const totalPrice = ((selectedSku?.price ?? 0) + modifierTotal) * quantity;

  return (
    <div className="mt-6 space-y-5">
      {/* Size selector */}
      {availableSkus.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Size</p>
          <div className="flex flex-wrap gap-2">
            {availableSkus.map((sku) => (
              <button
                key={sku.id}
                onClick={() => setSelectedSkuId(sku.id)}
                className={cn(
                  'rounded-lg border px-4 py-2 text-sm font-medium capitalize transition',
                  sku.id === selectedSkuId
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                )}
              >
                {sku.size} · {formatCurrency(sku.price)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modifier groups */}
      {modifierGroups.map((group) => (
        <div key={group.id}>
          <p className="mb-2 text-sm font-medium text-gray-700">
            {group.name}
            {group.is_required && <span className="ml-1 text-red-500">*</span>}
            {group.max_select > 1 && (
              <span className="ml-1 text-xs text-gray-400">
                (up to {group.max_select})
              </span>
            )}
          </p>
          <div className="space-y-2">
            {group.modifiers
              .filter((m) => m.is_available)
              .map((mod) => {
                const isSelected = (selectedModifiers[group.id] ?? []).some(
                  (m) => m.id === mod.id
                );
                return (
                  <label
                    key={mod.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 px-4 py-2.5 transition hover:border-orange-200 hover:bg-orange-50"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type={group.max_select === 1 ? 'radio' : 'checkbox'}
                        name={group.id}
                        checked={isSelected}
                        onChange={() => toggleModifier(group, mod)}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">{mod.name}</span>
                    </div>
                    {mod.price_delta !== 0 && (
                      <span className="text-sm font-medium text-gray-600">
                        {mod.price_delta > 0 ? '+' : ''}{formatCurrency(mod.price_delta)}
                      </span>
                    )}
                  </label>
                );
              })}
          </div>
        </div>
      ))}

      {/* Quantity + Add to cart */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-gray-100 transition text-lg"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-gray-100 transition text-lg"
          >
            +
          </button>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={!selectedSku}
          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
          size="lg"
        >
          Add to cart · {formatCurrency(totalPrice)}
        </Button>
      </div>
    </div>
  );
}
