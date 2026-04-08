'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  is_active: boolean;
  is_featured: boolean;
  categories: { name: string } | null;
  product_skus: Array<{ id: string; size: string; stock_quantity: number; is_available: boolean }>;
  product_images: Array<{ url: string; is_primary: boolean }>;
}

interface Props {
  products: Product[];
}

export function InventoryTable({ products }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Product</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Category</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Price</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Stock</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {products.map((product) => {
            const primaryImage =
              product.product_images?.find((i) => i.is_primary) ?? product.product_images?.[0];
            const totalStock = product.product_skus?.reduce(
              (s, sku) => s + sku.stock_quantity,
              0
            ) ?? 0;

            return (
              <tr key={product.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {primaryImage ? (
                        <Image
                          src={primaryImage.url}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-lg">🍽️</span>
                      )}
                    </div>
                    <span className="font-medium text-gray-900">{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {product.categories?.name ?? '—'}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {formatCurrency(product.base_price)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      totalStock === 0
                        ? 'text-red-500 font-medium'
                        : totalStock < 5
                        ? 'text-yellow-600 font-medium'
                        : 'text-gray-700'
                    }
                  >
                    {totalStock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      product.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {product.is_active ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-orange-600 hover:underline text-sm"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
