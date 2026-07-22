import type { GeoPoint } from "@/types/models";

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Great-circle distance between two coordinates using the Haversine formula.
 * Accurate to within ~0.5% for distances relevant to office geofencing.
 */
export function distanceInMeters(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));

  return EARTH_RADIUS_METERS * c;
}

export interface GeofenceCheckResult {
  withinGeofence: boolean;
  distanceMeters: number;
}

export function checkGeofence(
  currentLocation: GeoPoint,
  officeLocation: GeoPoint,
  radiusMeters: number,
  gpsVerificationEnabled: boolean
): GeofenceCheckResult {
  const distanceMeters = distanceInMeters(currentLocation, officeLocation);
  return {
    distanceMeters,
    withinGeofence: gpsVerificationEnabled ? distanceMeters <= radiusMeters : true,
  };
}
