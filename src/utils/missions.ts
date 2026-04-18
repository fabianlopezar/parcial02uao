import type { MissionProgress } from '../types/progress';

export function isMissionUnlocked(id: number, missions: MissionProgress[]): boolean {
  if (id === 1 || id === 2) return true;
  if (id === 3) return missions.some((m) => m.id === 2 && m.completed);
  return false;
}

export function countCompleted(missions: MissionProgress[]): number {
  return missions.filter((m) => m.completed).length;
}

export function remainingMissions(missions: MissionProgress[]): number {
  return missions.filter((m) => !m.completed).length;
}
