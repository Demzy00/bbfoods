export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  center_latitude: number;
  center_longitude: number;
  radius_km: number;
  base_fee: number;
  fee_per_km: number;
  min_order_amount: number;
}

export interface DeliveryEstimate {
  zone: DeliveryZone;
  distanceKm: number;
  fee: number;
  withinRadius: boolean;
}

/**
 * Haversine formula — calculates the great-circle distance between
 * two points on Earth in kilometres.
 */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const a2 =
    sinDLat * sinDLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinDLon * sinDLon;

  return R * 2 * Math.atan2(Math.sqrt(a2), Math.sqrt(1 - a2));
}

/**
 * Calculates the delivery fee for a given customer location against a zone.
 */
export function calculateDeliveryFee(
  customerCoords: Coordinates,
  zone: DeliveryZone
): DeliveryEstimate {
  const distanceKm = haversineDistance(customerCoords, {
    latitude: zone.center_latitude,
    longitude: zone.center_longitude,
  });

  const withinRadius = distanceKm <= zone.radius_km;
  const fee = withinRadius
    ? Math.round(zone.base_fee + distanceKm * zone.fee_per_km)
    : 0;

  return { zone, distanceKm, fee, withinRadius };
}

/**
 * Finds the best (closest in-radius) delivery zone for a customer location.
 * Returns null if no zone covers the location.
 */
export function findBestZone(
  customerCoords: Coordinates,
  zones: DeliveryZone[]
): DeliveryEstimate | null {
  const estimates = zones
    .map((zone) => calculateDeliveryFee(customerCoords, zone))
    .filter((e) => e.withinRadius)
    .sort((a, b) => a.fee - b.fee); // prefer lowest fee

  return estimates[0] ?? null;
}
