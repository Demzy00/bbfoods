import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-700">
            🍛 Fresh · Authentic · Delivered
          </span>
          <h1 className="mt-4 text-5xl font-black tracking-tight text-gray-900 sm:text-6xl">
            Real Nigerian flavours,{' '}
            <span className="text-orange-500">at your door</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-gray-600">
            From smoky jollof rice to perfectly spiced suya — every dish is freshly
            prepared and delivered hot to your address in Lagos.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild size="lg" className="bg-orange-500 hover:bg-orange-600 text-white">
              <Link href="/products">Order now</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/products?category=combos">View combos</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Decorative background blobs */}
      <div
        aria-hidden
        className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-20 right-40 h-64 w-64 rounded-full bg-amber-200/40 blur-2xl"
      />
    </section>
  );
}
