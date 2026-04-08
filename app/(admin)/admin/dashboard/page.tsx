import { createClient } from '@/lib/supabase/server';
import { AnalyticsChart } from '@/components/admin/AnalyticsChart';
import { formatCurrency } from '@/lib/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin Dashboard' };

export default async function DashboardPage() {
  const supabase = await createClient();

  // Summary stats
  const [ordersResult, revenueResult, customersResult] = await Promise.all([
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('payment_status', 'success'),
    supabase
      .from('orders')
      .select('total_amount')
      .eq('payment_status', 'success'),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_admin', false),
  ]);

  const totalRevenue = (revenueResult.data ?? []).reduce(
    (sum: number, o: { total_amount: number }) => sum + o.total_amount,
    0
  );

  // Daily revenue for last 14 days (for chart)
  const { data: dailyRevenue } = await supabase
    .from('orders')
    .select('created_at, total_amount')
    .eq('payment_status', 'success')
    .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString())
    .order('created_at');

  const stats = [
    { label: 'Total Orders', value: ordersResult.count ?? 0 },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue) },
    { label: 'Customers', value: customersResult.count ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Revenue (Last 14 Days)</h2>
        <AnalyticsChart data={dailyRevenue ?? []} />
      </div>
    </div>
  );
}
