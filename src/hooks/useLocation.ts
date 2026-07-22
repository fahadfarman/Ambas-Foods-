import { useCallback, useState } from "react";
import * as Location from "expo-location";

export interface CapturedLocation {
  latitude: number;
  longitude: number;
  address: string | null;
}

export function useLocation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const captureLocation = useCallback(async (): Promise<CapturedLocation> => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        throw new Error("Location permission is required to check in/out.");
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      let address: string | null = null;
      try {
        const [place] = await Location.reverseGeocodeAsync({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        if (place) {
          address = [place.name, place.street, place.city, place.region]
            .filter(Boolean)
            .join(", ");
        }
      } catch {
        // Reverse geocoding is best-effort; attendance still records lat/lng.
      }

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        address,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to determine your location.";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { captureLocation, loading, error };
}
