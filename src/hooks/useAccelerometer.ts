import { useCallback, useRef, useState } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { Motion } from '@capacitor/motion';
import { ACCEL_STILL_EPS, STILLNESS_DURATION_MS } from '../types/progress';
import { ensureMotionPermission } from '../services/permissions';

export function useAccelerometer() {
  const [stillProgress, setStillProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const doneRef = useRef(false);
  const handleRef = useRef<PluginListenerHandle | null>(null);

  const stop = useCallback(async () => {
    if (handleRef.current) {
      await handleRef.current.remove();
      handleRef.current = null;
    } else {
      await Motion.removeAllListeners();
    }
    setRunning(false);
    setStillProgress(0);
    doneRef.current = false;
  }, []);

  const startStillness = useCallback(async (onComplete: () => void) => {
    setError(null);
    doneRef.current = false;
    const ok = await ensureMotionPermission();
    if (!ok) {
      setError('Permiso de movimiento denegado');
      return;
    }
    await stop();
    setRunning(true);
    setStillProgress(0);

    let last = { x: 0, y: 0, z: 0 };
    let primed = false;
    let stillStart: number | null = null;

    const handle = await Motion.addListener('accel', (event) => {
      if (doneRef.current) return;
      const a =
        (event as { accelerationIncludingGravity?: { x: number; y: number; z: number } })
          .accelerationIncludingGravity ??
        (event as { acceleration?: { x: number; y: number; z: number } }).acceleration;
      if (!a) return;

      if (!primed) {
        last = { x: a.x, y: a.y, z: a.z };
        primed = true;
        return;
      }

      const dx = a.x - last.x;
      const dy = a.y - last.y;
      const dz = a.z - last.z;
      last = { x: a.x, y: a.y, z: a.z };
      const delta = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (delta < ACCEL_STILL_EPS) {
        if (stillStart === null) stillStart = Date.now();
        const elapsed = Date.now() - stillStart;
        setStillProgress(Math.min(1, elapsed / STILLNESS_DURATION_MS));
        if (elapsed >= STILLNESS_DURATION_MS) {
          doneRef.current = true;
          void handle.remove();
          handleRef.current = null;
          setRunning(false);
          onComplete();
        }
      } else {
        stillStart = null;
        setStillProgress(0);
      }
    });
    handleRef.current = handle;
  }, [stop]);

  return { stillProgress, error, running, startStillness, stop };
}
