import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseDb, isFirebaseConfigured } from '../firebase/config';
import type { UserProgressPayload } from '../types/progress';
import { normalizeProgress } from '../utils/progress';

const COLLECTION = 'users';

export async function fetchUserProgress(uid: string): Promise<UserProgressPayload | null> {
  if (!isFirebaseConfigured()) return null;
  const db = getFirebaseDb();
  if (!db) return null;
  const ref = doc(db, COLLECTION, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as { progress?: Partial<UserProgressPayload> };
  return normalizeProgress(data.progress ?? null);
}

export async function saveUserProgress(uid: string, progress: UserProgressPayload): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const db = getFirebaseDb();
  if (!db) return;
  const ref = doc(db, COLLECTION, uid);
  await setDoc(
    ref,
    {
      progress: {
        points: progress.points,
        missions: progress.missions.map((m) => ({ id: m.id, completed: m.completed })),
      },
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}
