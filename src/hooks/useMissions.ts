import { useCallback } from 'react';
import { useMissionStore } from '../store/useMissionStore';
import type { UserProgressPayload } from '../types/progress';
import { isMissionUnlocked } from '../utils/missions';

export function useMissions() {
  const progress = useMissionStore((s) => s.progress);
  const status = useMissionStore((s) => s.status);
  const error = useMissionStore((s) => s.error);
  const completeMission = useMissionStore((s) => s.completeMission);
  const lastSavedPhotoUri = useMissionStore((s) => s.lastSavedPhotoUri);
  const setLastPhotoUri = useMissionStore((s) => s.setLastPhotoUri);

  const unlocked = useCallback(
    (id: number) => isMissionUnlocked(id, progress.missions),
    [progress.missions]
  );

  const isDone = useCallback(
    (id: number) => progress.missions.some((m) => m.id === id && m.completed),
    [progress.missions]
  );

  return {
    progress: progress as UserProgressPayload,
    status,
    error,
    completeMission,
    lastSavedPhotoUri,
    setLastPhotoUri,
    isMissionUnlocked: unlocked,
    isMissionDone: isDone,
  };
}
