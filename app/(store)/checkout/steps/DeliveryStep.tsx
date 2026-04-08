'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutDeliverySchema, type CheckoutDeliveryValues } from '@/lib/validations/checkout';
import { AddressAutocomplete } from '@/components/store/AddressAutocomplete';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { findBestZone } from '@/lib/maps/delivery';
import { formatCurrency } from '@/lib/utils';

interface Props {
  onNext: (data: Record<string, unknown>) => void;
}

export function DeliveryStep({ onNext }: Props) {
  const [deliveryFee, setDeliveryFee] = useState<number | null>(null);
  const [zoneError, setZoneError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<CheckoutDeliveryValues>({
    resolver: zodResolver(checkoutDeliverySchema) as any,
  });

  async function handlePlaceSelect(place: {
    address: string;
    city: string;
    state: string;
    lat: number;
    lng: number;
  }) {
    setValue('address_line1', place.address);
    setValue('city', place.city);
    setValue('state', place.state);
    setValue('latitude', place.lat);
    setValue('longitude', place.lng);

    // Verify delivery radius
    setZoneError(null);
    try {
      const res = await fetch('/api/delivery/verify-radius', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: place.lat, longitude: place.lng }),
      });
      const data = await res.json();
      if (data.zone) {
        setValue('delivery_zone_id', data.zone.id);
        setValue('delivery_fee', data.fee);
        setDeliveryFee(data.fee);
      } else {
        setZoneError('Sorry, we do not deliver to this address yet.');
      }
    } catch {
      setZoneError('Could not verify delivery radius. Please try again.');
    }
  }

  function onSubmit(data: CheckoutDeliveryValues) {
    onNext(data as Record<string, unknown>);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <h2 className="text-xl font-semibold">Delivery Details</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700">Full Name</label>
          <Input {...register('full_name')} placeholder="Ada Okonkwo" />
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-500">{errors.full_name.message}</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Phone</label>
          <Input {...register('phone')} placeholder="08012345678" />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Delivery Address</label>
        <AddressAutocomplete onSelect={handlePlaceSelect} />
        {errors.address_line1 && (
          <p className="mt-1 text-xs text-red-500">{errors.address_line1.message}</p>
        )}
        {zoneError && <p className="mt-1 text-xs text-red-500">{zoneError}</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Apartment / Floor (optional)</label>
        <Input {...register('address_line2')} placeholder="Flat 3B" />
      </div>

      {deliveryFee !== null && (
        <div className="rounded-lg bg-orange-50 p-4 text-sm">
          <p className="font-medium text-orange-800">
            Delivery fee: {formatCurrency(deliveryFee)}
          </p>
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting || !!zoneError || deliveryFee === null}>
        Continue to review
      </Button>
    </form>
  );
}
