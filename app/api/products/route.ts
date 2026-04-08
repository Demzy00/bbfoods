import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { productFilterSchema } from '@/lib/validations/product';

/** GET /api/products — server-side search/filter for the catalog */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const filters = productFilterSchema.safeParse({
    q: searchParams.get('q'),
    category: searchParams.get('category'),
    min_price: searchParams.get('min_price'),
    max_price: searchParams.get('max_price'),
    size: searchParams.get('size'),
    page: searchParams.get('page') ?? 1,
    per_page: searchParams.get('per_page') ?? 12,
  });

  if (!filters.success) {
    return NextResponse.json({ error: filters.error.flatten() }, { status: 422 });
  }

  const f = filters.data;
  const supabase = await createClient();

  let query = supabase
    .from('products')
    .select(
      `
      id, name, slug, short_description, base_price, is_featured,
      categories ( name, slug ),
      product_images ( url, alt_text, is_primary ),
      product_skus ( id, size, price, stock_quantity, is_available )
    `,
      { count: 'exact' }
    )
    .eq('is_active', true);

  if (f.q) query = query.textSearch('search_vector', f.q);
  if (f.min_price) query = query.gte('base_price', f.min_price);
  if (f.max_price) query = query.lte('base_price', f.max_price);

  const from = (f.page - 1) * f.per_page;
  const to = from + f.per_page - 1;

  const { data, count, error } = await query
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data,
    meta: {
      total: count ?? 0,
      page: f.page,
      per_page: f.per_page,
      total_pages: Math.ceil((count ?? 0) / f.per_page),
    },
  });
}
