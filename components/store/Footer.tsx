import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="text-xl font-black text-gray-900">
              Brown<span className="text-orange-500">Bag</span>
            </span>
            <p className="mt-2 text-sm text-gray-500">
              Authentic Nigerian meals delivered fresh to your door.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Menu</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/products" className="hover:text-orange-600">All Dishes</Link></li>
              <li><Link href="/products?category=rice-dishes" className="hover:text-orange-600">Rice Dishes</Link></li>
              <li><Link href="/products?category=grills" className="hover:text-orange-600">Grills</Link></li>
              <li><Link href="/products?category=combos" className="hover:text-orange-600">Combos</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/login" className="hover:text-orange-600">Sign in</Link></li>
              <li><Link href="/signup" className="hover:text-orange-600">Create account</Link></li>
              <li><Link href="/account/orders" className="hover:text-orange-600">My orders</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Support</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><a href="tel:+2348012345678" className="hover:text-orange-600">Call us</a></li>
              <li><a href="https://wa.me/2348012345678" className="hover:text-orange-600">WhatsApp</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} BrownBag Foods. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
