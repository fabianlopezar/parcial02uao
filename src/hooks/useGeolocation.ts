import { useCallback, useRef, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';
import { haversineMeters } from '../utils/distance';
import { MOVEMENT_THRESHOLD_METERS } from '../types/progress';

export function useGeolocation() {
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const watchId = useRef<string | null>(null);
  const last = useRef<{ lat: number; lon: number } | null>(null);
  const first = useRef(true);

  const stopWatch = useCallback(async () => {
    if (watchId.current) {
      await Geolocation.clearWatch({ id: watchId.current });
      watchId.current = null;
    }
    last.current = null;
    first.current = true;
    setActive(false);
  }, []);

  const resetDistance = useCallback(() => {
    setDistanceMeters(0);
    last.current = null;
    first.current = true;
    setError(null);
  }, []);

  const startWatch = useCallback(async () => {
    setError(null);
    await stopWatch();
    resetDistance();
    setActive(true);

    const id = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      (pos, err) => {
        if (err) {
          const msg =
            typeof err === 'string'
              ? err
              : err && typeof err === 'object' && 'message' in err
                ? String((err as { message?: string }).message)
                : 'Error de geolocalización';
          setError(msg);
          return;
        }
        if (!pos) return;
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        if (first.current) {
          last.current = { lat, lon };
          first.current = false;
          return;
        }
        if (last.current) {
          const d = haversineMeters(last.current.lat, last.current.lon, lat, lon);
          setDistanceMeters((prev) => prev + d);
        }
        last.current = { lat, lon };
      }
    );
    watchId.current = id;
  }, [resetDistance, stopWatch]);

  const reachedThreshold = distanceMeters >= MOVEMENT_THRESHOLD_METERS;

  return {
    distanceMeters,
    reachedThreshold,
    error,
    active,
    startWatch,
    stopWatch,
    resetDistance,
  };
}
