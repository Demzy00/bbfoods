'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Props {
  categories: Category[];
}

export function ProductFilters({ categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      params.delete('page'); // reset pagination on filter change
      return params.toString();
    },
    [searchParams]
  );

  const activeCategory = searchParams.get('category');

  function applyFilter(name: string, value: string | null) {
    router.push(`${pathname}?${createQueryString(name, value)}`);
  }

  return (
    <aside className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">Category</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => applyFilter('category', null)}
              className={cn(
                'w-full rounded-lg px-3 py-2 text-left text-sm transition',
                !activeCategory
                  ? 'bg-orange-50 font-semibold text-orange-700'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              All dishes
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => applyFilter('category', cat.slug)}
                className={cn(
                  'w-full rounded-lg px-3 py-2 text-left text-sm transition',
                  activeCategory === cat.slug
                    ? 'bg-orange-50 font-semibold text-orange-700'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price range */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">Price</h3>
        <div className="space-y-1">
          {[
            { label: 'Under ₦2,000', min: null, max: '2000' },
            { label: '₦2,000 – ₦5,000', min: '2000', max: '5000' },
            { label: '₦5,000 – ₦10,000', min: '5000', max: '10000' },
            { label: 'Above ₦10,000', min: '10000', max: null },
          ].map((range) => (
            <button
              key={range.label}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                if (range.min) params.set('min_price', range.min);
                else params.delete('min_price');
                if (range.max) params.set('max_price', range.max);
                else params.delete('max_price');
                params.delete('page');
                router.push(`${pathname}?${params.toString()}`);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 transition"
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear all */}
      {searchParams.toString() && (
        <button
          onClick={() => router.push(pathname)}
          className="text-sm text-orange-600 hover:underline"
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}
