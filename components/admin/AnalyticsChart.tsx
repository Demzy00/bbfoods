'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';

interface DataPoint {
  created_at: string;
  total_amount: number;
}

interface Props {
  data: DataPoint[];
}

export function AnalyticsChart({ data }: Props) {
  // Aggregate by day
  const byDay: Record<string, number> = {};
  data.forEach((d) => {
    const day = format(new Date(d.created_at), 'MMM dd');
    byDay[day] = (byDay[day] ?? 0) + d.total_amount;
  });

  const chartData = Object.entries(byDay).map(([day, amount]) => ({ day, amount }));

  if (chartData.length === 0) {
    return <p className="text-gray-400 text-sm">No revenue data yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#9ca3af' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          formatter={(value) => [`₦${Number(value).toLocaleString()}`, 'Revenue']}
          contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }}
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#f97316"
          strokeWidth={2}
          fill="url(#revenueGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
