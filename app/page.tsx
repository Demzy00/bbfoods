import { createClient } from '@/lib/supabase/server';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { CartSidebar } from '@/components/store/CartSidebar';
import { ProductCard } from '@/components/store/ProductCard';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BrownBag Foods — Authentic Nigerian Meals Delivered',
};

const CATEGORIES = [
  { slug: 'rice-dishes', label: 'Rice Dishes',  icon: '🍚' },
  { slug: 'soups-stews', label: 'Soups & Stews', icon: '🍲' },
  { slug: 'proteins',    label: 'Proteins',      icon: '🍗' },
  { slug: 'small-chops', label: 'Small Chops',   icon: '🫙' },
  { slug: 'swallows',    label: 'Swallows',      icon: '🫓' },
  { slug: 'drinks',      label: 'Drinks',        icon: '🥤' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Browse the menu',  desc: 'Pick from our full range of freshly prepared Nigerian dishes.' },
  { step: '02', title: 'Choose your size', desc: 'Small, medium, large, or family — every dish comes in portions for everyone.' },
  { step: '03', title: 'Pay securely',     desc: 'Checkout with Paystack in seconds. Card, transfer, or USSD.' },
  { step: '04', title: 'We deliver hot',   desc: 'Your order leaves our kitchen and arrives at your door, piping hot.' },
];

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
    .order('created_at', { ascending: false })
    .limit(8);

  return (
    <>
      <Navbar />
      <main className="flex-1">

        {/* ── HERO ──────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-linear-to-br from-orange-50 via-white to-amber-50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-32 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-orange-700 tracking-wide">
                Fresh · Authentic · Delivered in Lagos
              </span>
              <h1 className="mt-5 text-5xl font-black tracking-tight text-gray-900 sm:text-6xl lg:text-7xl leading-[1.05]">
                Real Nigerian flavours,{' '}
                <span className="text-orange-500">at your door.</span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-gray-600 max-w-xl">
                From smoky firewood jollof rice to perfectly spiced suya — every dish is
                freshly prepared to order and delivered hot across Victoria Island, Lekki,
                and Ikoyi.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-7 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 transition-colors"
                >
                  Order now
                </Link>
                <Link
                  href="/products?category=small-chops"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-gray-200 bg-white px-7 text-sm font-semibold text-gray-700 hover:border-orange-300 hover:text-orange-600 transition-colors"
                >
                  View small chops
                </Link>
              </div>

              {/* Social proof */}
              <div className="mt-10 flex flex-wrap gap-6 text-sm text-gray-500">
                <span><span className="font-bold text-orange-500">500+</span> orders this week</span>
                <span><span className="font-bold text-orange-500">4.9★</span> avg. rating</span>
                <span><span className="font-bold text-orange-500">30–45 min</span> delivery</span>
              </div>
            </div>
          </div>
          <div aria-hidden className="absolute -right-24 -top-24 h-112 w-md rounded-full bg-orange-200/30 blur-3xl pointer-events-none" />
          <div aria-hidden className="absolute -bottom-16 right-32 h-64 w-64 rounded-full bg-amber-200/40 blur-2xl pointer-events-none" />
        </section>

        {/* ── CATEGORY STRIP ────────────────────────────────── */}
        <section className="border-b border-gray-100 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-4" style={{ scrollbarWidth: 'none' }}>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/products?category=${cat.slug}`}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-orange-400 hover:text-orange-600 transition-colors"
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURED DISHES ───────────────────────────────── */}
        {featuredProducts && featuredProducts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-black tracking-tight text-gray-900">Featured dishes</h2>
                <p className="mt-1 text-gray-500">Our most loved meals this week</p>
              </div>
              <Link href="/products" className="text-sm font-semibold text-orange-600 hover:text-orange-700">
                See full menu →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* ── HOW IT WORKS ──────────────────────────────────── */}
        <section className="bg-orange-50">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black tracking-tight text-gray-900">How it works</h2>
              <p className="mt-2 text-gray-500">From craving to door in four simple steps</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map(({ step, title, desc }) => (
                <div key={step} className="rounded-2xl bg-white p-6 shadow-sm">
                  <span className="text-4xl font-black text-orange-100">{step}</span>
                  <h3 className="mt-3 text-base font-bold text-gray-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-500">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── DELIVERY ZONE BANNER ──────────────────────────── */}
        <section className="bg-gray-900">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col items-center text-center gap-6">
            <h2 className="text-3xl font-black text-white tracking-tight">
              Currently delivering to{' '}
              <span className="text-orange-400">Victoria Island, Lekki & Ikoyi</span>
            </h2>
            <p className="max-w-lg text-gray-400 text-sm leading-relaxed">
              We cook fresh for every order — no batch cooking, no reheating. Enter your
              address at checkout and we'll confirm delivery availability instantly.
            </p>
            <Link
              href="/products"
              className="inline-flex h-12 items-center rounded-full bg-orange-500 px-8 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
            >
              Start your order
            </Link>
          </div>
        </section>

        {/* ── WHY BROWNBAG ──────────────────────────────────── */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: '🔥',
                title: 'Cooked fresh daily',
                desc: 'No shortcuts. Every dish is made from scratch with real ingredients on the day of your order.',
              },
              {
                icon: '📦',
                title: 'Packaged right',
                desc: 'Tamper-proof, eco-friendly packaging that keeps your food hot and presentable from kitchen to door.',
              },
              {
                icon: '⚡',
                title: '30–45 min delivery',
                desc: "Our riders know the island. We move fast so your food doesn't go cold.",
              },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex gap-4 rounded-2xl border border-gray-100 p-6">
                <span className="text-3xl shrink-0">{icon}</span>
                <div>
                  <h3 className="font-bold text-gray-900">{title}</h3>
                  <p className="mt-1 text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
      <Footer />
      <CartSidebar />
    </>
  );
}
