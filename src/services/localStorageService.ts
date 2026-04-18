import type { UserProgressPayload } from '../types/progress';
import { normalizeProgress } from '../utils/progress';

const KEY_PREFIX = 'mission_progress:';

function keyForUid(uid: string): string {
  return `${KEY_PREFIX}${uid}`;
}

export function loadProgressLocal(uid: string): UserProgressPayload | null {
  try {
    const raw = localStorage.getItem(keyForUid(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProgressPayload>;
    return normalizeProgress(parsed);
  } catch {
    return null;
  }
}

export function saveProgressLocal(uid: string, data: UserProgressPayload): void {
  const payload: UserProgressPayload = {
    points: data.points,
    missions: data.missions.map((m) => ({ id: m.id, completed: m.completed })),
  };
  localStorage.setItem(keyForUid(uid), JSON.stringify(payload));
}

export function clearProgressLocal(uid: string): void {
  localStorage.removeItem(keyForUid(uid));
}
