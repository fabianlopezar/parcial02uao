import { create } from 'zustand';
import type { User } from 'firebase/auth';
import type { UserProgressPayload } from '../types/progress';
import { computePoints, defaultMissions, mergeProgressPayload, normalizeProgress } from '../utils/progress';
import { fetchUserProgress, saveUserProgress } from '../services/firestoreService';
import { loadProgressLocal, saveProgressLocal } from '../services/localStorageService';
import { isFirebaseConfigured } from '../firebase/config';
import { notifyMissionCompleted, notifyOneMissionLeft } from '../services/notificationService';
import { isMissionUnlocked, remainingMissions } from '../utils/missions';

type Status = 'idle' | 'loading' | 'ready';

interface MissionState {
  user: User | null;
  status: Status;
  authChecked: boolean;
  error: string | null;
  progress: UserProgressPayload;
  lastSavedPhotoUri: string | null;
  setUser: (user: User | null) => Promise<void>;
  completeMission: (missionId: number) => Promise<void>;
  setLastPhotoUri: (uri: string | null) => void;
}

function initialProgress(): UserProgressPayload {
  return normalizeProgress(null);
}

export const useMissionStore = create<MissionState>((set, get) => ({
  user: null,
  status: 'idle',
  authChecked: false,
  error: null,
  progress: initialProgress(),
  lastSavedPhotoUri: null,

  setLastPhotoUri: (uri) => set({ lastSavedPhotoUri: uri }),

  setUser: async (user) => {
    if (!user) {
      set({
        user: null,
        status: 'idle',
        authChecked: true,
        progress: initialProgress(),
        lastSavedPhotoUri: null,
      });
      return;
    }
    set({ status: 'loading', error: null, user });
    try {
      const local = loadProgressLocal(user.uid);
      let remote: UserProgressPayload | null = null;
      if (isFirebaseConfigured()) {
        remote = await fetchUserProgress(user.uid);
      }
      let merged = normalizeProgress(null);
      if (local && remote) merged = mergeProgressPayload(local, remote);
      else if (local) merged = local;
      else if (remote) merged = remote;
      else merged = { points: 0, missions: defaultMissions() };

      merged = normalizeProgress(merged);
      saveProgressLocal(user.uid, merged);
      if (isFirebaseConfigured()) {
        await saveUserProgress(user.uid, merged);
      }
      set({ progress: merged, status: 'ready', authChecked: true });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Error al cargar progreso';
      set({ error: msg, status: 'ready', authChecked: true });
    }
  },

  completeMission: async (missionId: number) => {
    const { user, progress } = get();
    if (!user) return;
    if (progress.missions.some((m) => m.id === missionId && m.completed)) return;
    if (!isMissionUnlocked(missionId, progress.missions)) return;

    const missions = progress.missions.map((m) =>
      m.id === missionId ? { ...m, completed: true } : m
    );
    const next: UserProgressPayload = {
      points: computePoints(missions),
      missions,
    };

    saveProgressLocal(user.uid, next);
    if (isFirebaseConfigured()) {
      await saveUserProgress(user.uid, next);
    }
    set({ progress: next });

    await notifyMissionCompleted();

    const afterLeft = remainingMissions(next.missions);
    if (afterLeft === 1) {
      await notifyOneMissionLeft();
    }
  },
}));

