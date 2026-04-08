import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export const metadata: Metadata = { title: 'Order Details' };

export default async function OrderDetailPage({ params }: PageProps) {
  const { orderId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*),
      order_status_history ( new_status, note, created_at )
    `)
    .eq('id', orderId)
    .eq('profile_id', user!.id)
    .single();

  if (!order) notFound();

  const deliveryAddress = order.delivery_address as Record<string, string>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{order.order_number}</h1>
          <p className="text-gray-500">{formatDate(order.created_at)}</p>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-sm font-medium',
            ORDER_STATUS_COLORS[order.order_status]
          )}
        >
          {ORDER_STATUS_LABELS[order.order_status]}
        </span>
      </div>

      {/* Items */}
      <section>
        <h2 className="mb-3 font-semibold text-gray-900">Items</h2>
        <div className="divide-y rounded-xl border border-gray-200">
          {order.order_items.map((item: { id: string; product_name: string; size: string; quantity: number; unit_price: number; line_total: number }) => (
            <div key={item.id} className="flex justify-between p-4">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-500">{item.size} × {item.quantity}</p>
              </div>
              <p className="font-semibold">{formatCurrency(item.line_total)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Totals */}
      <section className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
        </div>
        {order.discount_amount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Delivery</span><span>{formatCurrency(order.delivery_fee)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 font-bold text-base">
          <span>Total</span>
          <span className="text-orange-600">{formatCurrency(order.total_amount)}</span>
        </div>
      </section>

      {/* Delivery Address */}
      <section>
        <h2 className="mb-2 font-semibold">Delivery Address</h2>
        <p className="text-gray-700">
          {deliveryAddress.full_name}<br />
          {deliveryAddress.address_line1}
          {deliveryAddress.address_line2 && `, ${deliveryAddress.address_line2}`}<br />
          {deliveryAddress.city}, {deliveryAddress.state}
        </p>
      </section>

      {/* Re-order */}
      <Button asChild className="w-full">
        <Link href="/products">Re-order</Link>
      </Button>
    </div>
  );
}
