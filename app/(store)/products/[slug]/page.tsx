import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProductGallery } from '@/components/store/ProductGallery';
import { MealCustomizer } from '@/components/store/MealCustomizer';
import { UpsellModal } from '@/components/store/UpsellModal';
import { formatCurrency } from '@/lib/utils';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('name, short_description')
    .eq('slug', slug)
    .single();

  if (!data) return { title: 'Product not found' };
  return {
    title: data.name,
    description: data.short_description ?? undefined,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from('products')
    .select(`
      *,
      categories ( name, slug ),
      product_images ( * ),
      product_skus ( * ),
      modifier_groups (
        *,
        modifiers ( * )
      )
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (!product) notFound();

  const { data: mealDeals } = await supabase
    .from('meal_deals')
    .select('*')
    .eq('is_active', true);

  const primaryImage = product.product_images?.find((i: { is_primary: boolean }) => i.is_primary)
    ?? product.product_images?.[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="lg:grid lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <ProductGallery images={product.product_images ?? []} />

        {/* Info */}
        <div className="mt-8 lg:mt-0">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {product.name}
          </h1>
          <p className="mt-2 text-lg text-gray-500">
            {product.short_description}
          </p>
          <p className="mt-4 text-2xl font-semibold text-orange-600">
            {formatCurrency(product.base_price)}
          </p>

          <p className="mt-6 text-gray-700">{product.description}</p>

          {/* Customizer (size, modifiers, add to cart) */}
          <MealCustomizer
            product={product}
            skus={product.product_skus ?? []}
            modifierGroups={product.modifier_groups ?? []}
          />

          {/* "Make it a Meal" upsell */}
          {(mealDeals?.length ?? 0) > 0 && (
            <UpsellModal mealDeals={mealDeals ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
