import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge';
import { RefundModal } from '@/components/admin/RefundModal';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export const metadata: Metadata = { title: 'Order Detail — Admin' };

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { orderId } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      profiles ( full_name, phone ),
      order_items (*),
      order_status_history ( new_status, old_status, note, created_at ),
      refunds (*)
    `)
    .eq('id', orderId)
    .single();

  if (!order) notFound();

  const deliveryAddress = order.delivery_address as Record<string, string>;
  const totalRefunded = (order.refunds ?? []).reduce(
    (s: number, r: { amount: number }) => s + r.amount,
    0
  );

  return (
    <div className="max-w-3xl space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{order.order_number}</h1>
          <p className="text-gray-500">{formatDate(order.created_at)}</p>
          <p className="text-gray-700 mt-1">
            {(order.profiles as { full_name: string } | null)?.full_name ?? 'Guest'} ·{' '}
            {(order.profiles as { phone: string } | null)?.phone}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <OrderStatusBadge status={order.order_status} />
          <span className="text-xs text-gray-400">Payment: {order.payment_status}</span>
        </div>
      </div>

      {/* Items */}
      <section>
        <h2 className="mb-3 font-semibold">Order Items</h2>
        <div className="divide-y rounded-xl border border-gray-200">
          {order.order_items.map((item: { id: string; product_name: string; sku_code: string; size: string; quantity: number; unit_price: number; line_total: number }) => (
            <div key={item.id} className="flex justify-between p-4">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-500">
                  {item.sku_code} · {item.size} × {item.quantity} @ {formatCurrency(item.unit_price)}
                </p>
              </div>
              <span className="font-semibold">{formatCurrency(item.line_total)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Totals */}
      <section className="rounded-xl border bg-gray-50 p-4 space-y-2 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
        {order.discount_amount > 0 && (
          <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span></div>
        )}
        <div className="flex justify-between"><span>Delivery</span><span>{formatCurrency(order.delivery_fee)}</span></div>
        <div className="flex justify-between border-t pt-2 font-bold text-base">
          <span>Total</span><span className="text-orange-600">{formatCurrency(order.total_amount)}</span>
        </div>
        {totalRefunded > 0 && (
          <div className="flex justify-between text-red-500"><span>Total Refunded</span><span>-{formatCurrency(totalRefunded)}</span></div>
        )}
      </section>

      {/* Delivery address */}
      <section>
        <h2 className="mb-2 font-semibold">Delivery Address</h2>
        <p className="text-gray-700">
          {deliveryAddress.address_line1}
          {deliveryAddress.address_line2 && `, ${deliveryAddress.address_line2}`},{' '}
          {deliveryAddress.city}, {deliveryAddress.state}
        </p>
      </section>

      {/* Status history */}
      <section>
        <h2 className="mb-3 font-semibold">Status History</h2>
        <ol className="space-y-2 border-l-2 border-gray-200 pl-4">
          {order.order_status_history.map((h: { new_status: string; old_status: string | null; note: string | null; created_at: string }, i: number) => (
            <li key={i} className="text-sm">
              <span className="font-medium text-gray-900">{h.new_status}</span>
              {h.note && <span className="text-gray-500"> — {h.note}</span>}
              <span className="ml-2 text-xs text-gray-400">{formatDate(h.created_at)}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Refund */}
      {order.payment_status === 'success' && (
        <RefundModal
          orderId={order.id}
          paystackRef={order.paystack_reference ?? ''}
          maxRefundable={order.total_amount - totalRefunded}
        />
      )}
    </div>
  );
}
