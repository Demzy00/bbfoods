import { ProductCard } from './ProductCard';
import { EmptyState } from '@/components/shared/EmptyState';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Props {
  products: Parameters<typeof ProductCard>[0]['product'][];
}

export function ProductGrid({ products }: Props) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="No dishes found"
        description="Try adjusting your filters or search term."
        action={
          <Button asChild variant="outline">
            <Link href="/products">Clear filters</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
