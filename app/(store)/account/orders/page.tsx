import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Order History' };

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, total_amount, order_status, created_at, order_items(product_name, quantity)')
    .eq('profile_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Order History</h1>

      {(orders?.length ?? 0) === 0 ? (
        <div className="rounded-xl border border-gray-200 p-10 text-center">
          <p className="text-gray-400">No orders yet.</p>
          <Link href="/products" className="mt-2 inline-block text-orange-600 hover:underline">
            Browse menu
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders!.map((order) => (
            <div key={order.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{order.order_number}</p>
                  <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatCurrency(order.total_amount)}</p>
                  <span
                    className={cn(
                      'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
                      ORDER_STATUS_COLORS[order.order_status]
                    )}
                  >
                    {ORDER_STATUS_LABELS[order.order_status]}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 border-t pt-3">
                <p className="text-sm text-gray-500">
                  {order.order_items?.map((i: { product_name: string; quantity: number }) => `${i.product_name} ×${i.quantity}`).join(', ')}
                </p>
                <div className="flex gap-2">
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="text-sm text-orange-600 hover:underline"
                  >
                    View details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
