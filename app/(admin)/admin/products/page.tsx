import { createClient } from '@/lib/supabase/server';
import { InventoryTable } from '@/components/admin/InventoryTable';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Products — Admin' };

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const { data: productsRaw } = await supabase
    .from('products')
    .select(`
      id, name, slug, base_price, is_active, is_featured,
      categories ( name ),
      product_skus ( id, size, price, stock_quantity, is_available ),
      product_images ( url, is_primary )
    `)
    .order('created_at', { ascending: false });

  // Cast needed until `supabase gen types` is run
  const products = productsRaw as Parameters<typeof InventoryTable>[0]['products'] | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/admin/products/new">+ Add Product</Link>
        </Button>
      </div>
      <InventoryTable products={products ?? []} />
    </div>
  );
}
