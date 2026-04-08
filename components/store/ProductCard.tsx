import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    short_description: string | null;
    base_price: number;
    is_featured?: boolean;
    product_images?: Array<{ url: string; alt_text: string | null; is_primary: boolean }>;
    product_skus?: Array<{ stock_quantity: number; is_available: boolean }>;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.product_images?.find((i) => i.is_primary) ?? product.product_images?.[0];

  const isOutOfStock =
    product.product_skus?.every((s) => s.stock_quantity === 0 || !s.is_available) ?? false;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt_text ?? product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-5xl">🍽️</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute left-3 top-3 flex gap-2">
            {product.is_featured && (
              <Badge className="bg-orange-500 text-white text-xs">Featured</Badge>
            )}
            {isOutOfStock && (
              <Badge variant="secondary" className="text-xs">Sold out</Badge>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
          {product.short_description && (
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">
              {product.short_description}
            </p>
          )}
          <p className="mt-3 font-bold text-orange-600">
            {formatCurrency(product.base_price)}
          </p>
        </div>
      </div>
    </Link>
  );
}
