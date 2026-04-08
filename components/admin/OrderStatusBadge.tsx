import { cn, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';

interface Props {
  status: string;
}

export function OrderStatusBadge({ status }: Props) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
        ORDER_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'
      )}
    >
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
