'use client';

import Link from 'next/link';
import { OrderStatusBadge } from './OrderStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  order_status: string;
  payment_status: string;
  created_at: string;
  profiles?: { full_name: string | null; phone: string | null } | null;
}

interface Props {
  orders: Order[];
}

export function OrdersTable({ orders }: Props) {
  if (orders.length === 0) {
    return <p className="text-gray-400">No orders yet.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Order</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Customer</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Payment</th>
            <th className="px-4 py-3 text-right font-medium text-gray-500">Total</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50 transition">
              <td className="px-4 py-3">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="font-medium text-orange-600 hover:underline"
                >
                  {order.order_number}
                </Link>
              </td>
              <td className="px-4 py-3 text-gray-700">
                {order.profiles?.full_name ?? 'Guest'}
              </td>
              <td className="px-4 py-3">
                <OrderStatusBadge status={order.order_status} />
              </td>
              <td className="px-4 py-3">
                <span className="capitalize text-gray-600">{order.payment_status}</span>
              </td>
              <td className="px-4 py-3 text-right font-semibold text-gray-900">
                {formatCurrency(order.total_amount)}
              </td>
              <td className="px-4 py-3 text-gray-500">{formatDate(order.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
