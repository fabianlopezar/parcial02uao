import { useCallback } from 'react';
import { loginEmail, logout as authLogout, registerEmail } from '../services/authService';
import { useMissionStore } from '../store/useMissionStore';

export function useAuth() {
  const user = useMissionStore((s) => s.user);
  const authChecked = useMissionStore((s) => s.authChecked);
  const status = useMissionStore((s) => s.status);

  const login = useCallback(async (email: string, password: string) => {
    await loginEmail(email, password);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    await registerEmail(email, password);
  }, []);

  const logout = useCallback(async () => {
    await authLogout();
  }, []);

  const ready = authChecked && status !== 'loading';

  return {
    user,
    ready,
    login,
    register,
    logout,
  };
}
