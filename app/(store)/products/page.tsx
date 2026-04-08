import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProductGrid } from '@/components/store/ProductGrid';
import { ProductFilters } from '@/components/store/ProductFilters';
import { Pagination } from '@/components/store/Pagination';
import { productFilterSchema } from '@/lib/validations/product';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Menu',
  description: 'Browse our full menu of authentic Nigerian dishes.',
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const filters = productFilterSchema.parse({
    q: params.q,
    category: params.category,
    min_price: params.min_price,
    max_price: params.max_price,
    size: params.size,
    page: params.page ?? 1,
    per_page: 12,
  });

  const supabase = await createClient();

  let query = supabase
    .from('products')
    .select(
      `
      id, name, slug, short_description, base_price,
      product_images ( url, alt_text, is_primary ),
      product_skus ( id, size, price, stock_quantity, is_available )
    `,
      { count: 'exact' }
    )
    .eq('is_active', true);

  if (filters.q) {
    query = query.textSearch('search_vector', filters.q);
  }
  if (filters.category) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', filters.category)
      .single();
    if (cat) query = query.eq('category_id', cat.id);
  }
  if (filters.min_price) {
    query = query.gte('base_price', filters.min_price);
  }
  if (filters.max_price) {
    query = query.lte('base_price', filters.max_price);
  }

  const from = (filters.page - 1) * filters.per_page;
  const to = from + filters.per_page - 1;

  const { data: products, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('sort_order');

  const totalPages = Math.ceil((count ?? 0) / filters.per_page);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-gray-900">
        Our Menu
      </h1>
      <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-8">
        <Suspense>
          <ProductFilters categories={categories ?? []} />
        </Suspense>
        <div>
          <ProductGrid products={products ?? []} />
          <Suspense>
            <Pagination currentPage={filters.page} totalPages={totalPages} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
