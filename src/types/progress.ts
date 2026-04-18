export interface MissionProgress {
  id: number;
  completed: boolean;
}

export interface UserProgressPayload {
  points: number;
  missions: MissionProgress[];
}

export const POINTS_PER_MISSION = 40;
export const TOTAL_MISSIONS = 3;
export const MOVEMENT_THRESHOLD_METERS = 30;
export const STILLNESS_DURATION_MS = 10_000;
export const ACCEL_STILL_EPS = 0.25;
