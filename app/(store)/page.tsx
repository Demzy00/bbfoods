import { createClient } from '@/lib/supabase/server';
import { Hero } from '@/components/store/Hero';
import { ProductGrid } from '@/components/store/ProductGrid';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BrownBag Foods — Fresh Meals Delivered',
};

export default async function HomePage() {
  const supabase = await createClient();

  const { data: featuredProducts } = await supabase
    .from('products')
    .select(`
      id, name, slug, short_description, base_price, is_featured,
      product_images ( url, alt_text, is_primary ),
      product_skus ( id, size, price, stock_quantity, is_available )
    `)
    .eq('is_active', true)
    .eq('is_featured', true)
    .limit(8);

  return (
    <>
      <Hero />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold tracking-tight text-gray-900">
          Featured Dishes
        </h2>
        <ProductGrid products={featuredProducts ?? []} />
      </section>
    </>
  );
}
