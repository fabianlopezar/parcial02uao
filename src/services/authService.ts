import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../firebase/config';

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    cb(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, cb);
}

export async function registerEmail(email: string, password: string): Promise<User> {
  if (!isFirebaseConfigured()) throw new Error('Firebase no configurado (.env)');
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Auth no disponible');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function loginEmail(email: string, password: string): Promise<User> {
  if (!isFirebaseConfigured()) throw new Error('Firebase no configurado (.env)');
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Auth no disponible');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logout(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}
