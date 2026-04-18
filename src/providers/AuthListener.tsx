import { useEffect } from 'react';
import { subscribeAuth } from '../services/authService';
import { useMissionStore } from '../store/useMissionStore';

export function AuthListener() {
  const setUser = useMissionStore((s) => s.setUser);

  useEffect(() => {
    const unsub = subscribeAuth((u) => {
      void setUser(u);
    });
    return () => unsub();
  }, [setUser]);

  return null;
}
