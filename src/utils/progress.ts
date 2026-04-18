import {
  POINTS_PER_MISSION,
  type MissionProgress,
  type UserProgressPayload,
} from '../types/progress';

export function defaultMissions(): MissionProgress[] {
  return [
    { id: 1, completed: false },
    { id: 2, completed: false },
    { id: 3, completed: false },
  ];
}

export function computePoints(missions: MissionProgress[]): number {
  return missions.filter((m) => m.completed).length * POINTS_PER_MISSION;
}

export function normalizeProgress(input: Partial<UserProgressPayload> | null): UserProgressPayload {
  const base = defaultMissions();
  const missions = base.map((m) => {
    const found = input?.missions?.find((x) => x.id === m.id);
    return { id: m.id, completed: Boolean(found?.completed) };
  });
  const points = computePoints(missions);
  return { points, missions };
}

export function mergeProgressPayload(
  a: UserProgressPayload,
  b: UserProgressPayload
): UserProgressPayload {
  const missions = defaultMissions().map((m) => {
    const ca = a.missions.find((x) => x.id === m.id)?.completed;
    const cb = b.missions.find((x) => x.id === m.id)?.completed;
    return { id: m.id, completed: Boolean(ca || cb) };
  });
  return { points: computePoints(missions), missions };
}
