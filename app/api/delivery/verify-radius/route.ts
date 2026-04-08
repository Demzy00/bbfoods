import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { findBestZone, type DeliveryZone } from '@/lib/maps/delivery';
import { z } from 'zod';

const schema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 422 });
  }

  const supabase = await createClient();
  const { data: zones } = await supabase
    .from('delivery_zones')
    .select('*')
    .eq('is_active', true);

  if (!zones?.length) {
    return NextResponse.json({ zone: null, fee: null, message: 'No active delivery zones' });
  }

  const estimate = findBestZone(parsed.data, zones as DeliveryZone[]);

  if (!estimate) {
    return NextResponse.json({
      zone: null,
      fee: null,
      message: 'This address is outside our delivery area',
    });
  }

  return NextResponse.json({
    zone: estimate.zone,
    fee: estimate.fee,
    distanceKm: Number(estimate.distanceKm.toFixed(2)),
  });
}
