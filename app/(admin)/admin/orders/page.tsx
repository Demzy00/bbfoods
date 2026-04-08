import { createClient } from '@/lib/supabase/server';
import { OrdersTable } from '@/components/admin/OrdersTable';
import type { Metadata } from 'next';
import type { Order } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'Orders — Admin' };

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const { data: ordersRaw } = await supabase
    .from('orders')
    .select(`
      id, order_number, total_amount, order_status, payment_status,
      created_at,
      profiles ( full_name, phone )
    `)
    .order('created_at', { ascending: false })
    .limit(100);

  const orders = ordersRaw as Order[] | null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      <OrdersTable orders={orders ?? []} />
    </div>
  );
}
