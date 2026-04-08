import { z } from 'zod';

export const orderStatusSchema = z.enum([
  'pending',
  'payment_pending',
  'paid',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
  'partially_refunded',
]);

export const updateOrderStatusSchema = z.object({
  order_status: orderStatusSchema,
  note: z.string().max(500).optional(),
});

export type UpdateOrderStatusValues = z.infer<typeof updateOrderStatusSchema>;

export const refundSchema = z.object({
  amount: z.number().positive('Refund amount must be positive'),
  reason: z.string().min(5, 'Please provide a reason for the refund'),
});

export type RefundFormValues = z.infer<typeof refundSchema>;

export const couponSchema = z.object({
  code: z.string().min(3).max(20).toUpperCase(),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.number().positive(),
  min_order_amount: z.number().min(0).default(0),
  max_uses: z.number().int().positive().optional(),
  expires_at: z.string().datetime().optional(),
});

export type CouponFormValues = z.infer<typeof couponSchema>;
