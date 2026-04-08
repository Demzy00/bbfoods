'use client';

import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';

interface PlaceResult {
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
}

interface Props {
  onSelect: (place: PlaceResult) => void;
  placeholder?: string;
}

export function AddressAutocomplete({
  onSelect,
  placeholder = 'Enter your delivery address',
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Load the Google Maps JavaScript API with Places library
    const existing = document.querySelector('#google-maps-script');
    if (existing) {
      setLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!loaded || !inputRef.current) return;

    const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
      componentRestrictions: { country: 'ng' },
      fields: ['address_components', 'geometry', 'formatted_address'],
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place.geometry?.location) return;

      const components = place.address_components ?? [];
      const get = (type: string) =>
        components.find((c) => c.types.includes(type))?.long_name ?? '';

      onSelect({
        address: place.formatted_address ?? '',
        city: get('locality') || get('sublocality_level_1') || get('administrative_area_level_2'),
        state: get('administrative_area_level_1'),
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      });
    });
  }, [loaded, onSelect]);

  return (
    <Input
      ref={inputRef}
      type="text"
      placeholder={placeholder}
      className="w-full"
      autoComplete="off"
    />
  );
}

// Extend the global window type for Google Maps
declare global {
  interface Window {
    google: typeof google;
  }
}
