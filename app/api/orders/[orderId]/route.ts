import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/guard';
import { createAdminClient } from '@/lib/supabase/server';
import { createRefund } from '@/lib/paystack/client';
import { updateOrderStatusSchema, refundSchema } from '@/lib/validations/order';
import { toKobo } from '@/lib/utils';
import { z } from 'zod';

interface RouteContext {
  params: Promise<{ orderId: string }>;
}

/** PATCH /api/orders/:orderId — update order status (admin only) */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const result = await requireAdmin();
  if ('error' in result) return result.error;

  const { orderId } = await params;
  const body = await request.json();

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const supabase = await createAdminClient();

  const { error } = await supabase
    .from('orders')
    .update({ order_status: parsed.data.order_status })
    .eq('id', orderId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (parsed.data.note) {
    await supabase.from('order_status_history').insert({
      order_id: orderId,
      new_status: parsed.data.order_status,
      note: parsed.data.note,
    });
  }

  return NextResponse.json({ success: true });
}

/** POST /api/orders/:orderId/refund — initiate a refund (admin only) */
export async function POST(request: NextRequest, { params }: RouteContext) {
  const result = await requireAdmin();
  if ('error' in result) return result.error;

  const { orderId } = await params;
  const body = await request.json();

  const parsed = refundSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const supabase = await createAdminClient();

  const { data: order } = await supabase
    .from('orders')
    .select('paystack_reference, total_amount, payment_status')
    .eq('id', orderId)
    .single();

  if (!order || order.payment_status !== 'success') {
    return NextResponse.json({ error: 'Order is not eligible for refund' }, { status: 409 });
  }

  if (!order.paystack_reference) {
    return NextResponse.json({ error: 'No Paystack reference on this order' }, { status: 400 });
  }

  // Initiate refund on Paystack
  const refundRes = await createRefund({
    transaction: order.paystack_reference,
    amount: toKobo(parsed.data.amount),
    merchant_note: parsed.data.reason,
  });

  // Record refund in DB
  await supabase.from('refunds').insert({
    order_id: orderId,
    amount: parsed.data.amount,
    reason: parsed.data.reason,
    paystack_refund_id: refundRes.data?.id ?? null,
    status: 'pending',
  });

  return NextResponse.json({ success: true, refund: refundRes.data });
}
