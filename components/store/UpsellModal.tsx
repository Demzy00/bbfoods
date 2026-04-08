'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/store/cart';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface MealDeal {
  id: string;
  name: string;
  description: string | null;
  price_delta: number;
}

interface Props {
  mealDeals: MealDeal[];
}

export function UpsellModal({ mealDeals }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { items, updateQuantity } = useCartStore();

  // Only show if there's something in the cart
  if (items.length === 0 || mealDeals.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-4">
      <button
        className="flex w-full items-center justify-between text-left"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <div>
          <p className="font-semibold text-orange-800">🍱 Make it a Meal</p>
          <p className="text-sm text-orange-600">Add a side + drink for less</p>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 text-orange-600" />
        ) : (
          <ChevronDown className="h-5 w-5 text-orange-600" />
        )}
      </button>

      {expanded && (
        <div className="mt-4 space-y-3">
          {mealDeals.map((deal) => (
            <div
              key={deal.id}
              className="flex items-center justify-between rounded-xl border border-orange-200 bg-white p-3"
            >
              <div>
                <p className="font-medium text-gray-900">{deal.name}</p>
                {deal.description && (
                  <p className="text-sm text-gray-500">{deal.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-orange-600">
                  +{formatCurrency(deal.price_delta)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    // Apply meal deal to the most recently added cart item
                    const lastItem = items[items.length - 1];
                    if (!lastItem) return;
                    // Note: in a full implementation this would update the item's mealDeal field
                    // For now we show the UI pattern
                    alert(`Meal deal "${deal.name}" added!`);
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
