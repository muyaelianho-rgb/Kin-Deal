const earthKm = 6371;

export const nearbyRadii = [2, 5, 10, 20] as const;

export type NearbyRadius = (typeof nearbyRadii)[number];

export function distanceKm(fromLat: number, fromLng: number, toLat: number, toLng: number): number {
  const lat1 = toRad(fromLat);
  const lat2 = toRad(toLat);
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthKm * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function parseRadius(value: string | undefined): number {
  const radius = Number(value);
  return nearbyRadii.includes(radius as NearbyRadius) ? radius : 5;
}

export function parseCoordinate(value: string | undefined, min: number, max: number): number | null {
  if (!value) return null;
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate) || coordinate < min || coordinate > max) return null;
  return coordinate;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(1, Math.round(km * 1000))} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
