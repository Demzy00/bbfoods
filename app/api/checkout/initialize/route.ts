import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/guard';
import { initializePayment } from '@/lib/paystack/client';
import { toKobo } from '@/lib/utils';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const result = await requireAuth();
  if ('error' in result) return result.error;
  const { user } = result;

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
  }

  const supabase = await createAdminClient();

  // Fetch the order — verify it belongs to this user
  const { data: order } = await supabase
    .from('orders')
    .select('id, total_amount, paystack_reference, payment_status')
    .eq('id', orderId)
    .eq('profile_id', user.id)
    .single();

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  if (order.payment_status === 'success') {
    return NextResponse.json({ error: 'Order is already paid' }, { status: 409 });
  }

  const reference = order.paystack_reference ?? `BBF-${Date.now()}-${orderId.slice(0, 8)}`;

  const paystackRes = await initializePayment({
    email: user.email!,
    amount: toKobo(order.total_amount),
    reference,
    callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/confirmation?ref=${reference}`,
    metadata: { order_id: orderId, user_id: user.id },
  });

  // Store access_code and reference for later verification
  await supabase
    .from('orders')
    .update({
      paystack_reference: reference,
      paystack_access_code: paystackRes.data.access_code,
      order_status: 'payment_pending',
      payment_status: 'pending',
    })
    .eq('id', orderId);

  return NextResponse.json({
    access_code: paystackRes.data.access_code,
    reference,
    email: user.email,
    amount: toKobo(order.total_amount),
  });
}
