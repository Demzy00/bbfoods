import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'My Account' };

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single();

  const { data: recentOrders } = await supabase
    .from('orders')
    .select('id, order_number, total_amount, order_status, created_at')
    .eq('profile_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome, {profile?.full_name ?? user!.email}
        </h1>
        <p className="text-gray-500">{user!.email}</p>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Orders</h2>
          <Link href="/account/orders" className="text-sm text-orange-600 hover:underline">
            View all
          </Link>
        </div>

        {(recentOrders?.length ?? 0) === 0 ? (
          <p className="text-gray-400">No orders yet.</p>
        ) : (
          <div className="divide-y rounded-xl border border-gray-200">
            {recentOrders!.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition"
              >
                <div>
                  <p className="font-medium text-gray-900">{order.order_number}</p>
                  <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(order.total_amount)}</p>
                  <span
                    className={cn(
                      'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
                      ORDER_STATUS_COLORS[order.order_status]
                    )}
                  >
                    {ORDER_STATUS_LABELS[order.order_status]}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="flex gap-4">
        <Link
          href="/account/addresses"
          className="flex-1 rounded-xl border border-gray-200 p-4 hover:bg-gray-50 transition text-center"
        >
          <p className="font-semibold">Saved Addresses</p>
          <p className="text-sm text-gray-400">Manage delivery addresses</p>
        </Link>
        <Link
          href="/account/orders"
          className="flex-1 rounded-xl border border-gray-200 p-4 hover:bg-gray-50 transition text-center"
        >
          <p className="font-semibold">Order History</p>
          <p className="text-sm text-gray-400">View all past orders</p>
        </Link>
      </section>
    </div>
  );
}
