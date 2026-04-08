import { NextRequest, NextResponse } from 'next/server';
import { verifyPaystackSignature } from '@/lib/paystack/verify';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Paystack webhook handler.
 * - Excluded from middleware auth check (see middleware.ts matcher).
 * - Verifies HMAC-SHA512 signature before processing any event.
 * - Uses service-role Supabase client to bypass RLS for webhook updates.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-paystack-signature') ?? '';

  // 1. Authenticate the webhook
  let isValid = false;
  try {
    isValid = verifyPaystackSignature(rawBody, signature);
  } catch {
    return NextResponse.json({ error: 'Signature verification error' }, { status: 500 });
  }

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const supabase = await createAdminClient();

  try {
    switch (event.event) {
      case 'charge.success': {
        const { reference } = event.data;

        // Idempotent: UNIQUE constraint on paystack_reference prevents double-processing
        const { data: order } = await supabase
          .from('orders')
          .update({
            payment_status: 'success',
            order_status: 'paid',
          })
          .eq('paystack_reference', reference)
          .select('id')
          .single();

        if (order) {
          await supabase.from('order_status_history').insert({
            order_id: order.id,
            old_status: 'payment_pending',
            new_status: 'paid',
            note: `Paystack charge.success webhook. Ref: ${reference}`,
          });
        }
        break;
      }

      case 'charge.failed': {
        const { reference } = event.data;
        await supabase
          .from('orders')
          .update({ payment_status: 'failed' })
          .eq('paystack_reference', reference);
        break;
      }

      case 'transfer.success':
      case 'refund.processed': {
        const ref = event.data?.transaction_reference ?? event.data?.reference;
        if (ref) {
          await supabase
            .from('refunds')
            .update({ status: 'completed' })
            .eq('paystack_refund_id', ref);

          await supabase
            .from('orders')
            .update({ payment_status: 'refunded', order_status: 'refunded' })
            .eq('paystack_reference', ref);
        }
        break;
      }

      default:
        // Return 200 so Paystack stops retrying unknown events
        console.log(`[Paystack Webhook] Unhandled event: ${event.event}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Paystack Webhook] Processing error:', error);
    // Return 500 so Paystack retries
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
