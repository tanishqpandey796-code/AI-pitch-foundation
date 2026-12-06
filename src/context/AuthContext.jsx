import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearAccessToken,
  registerUnauthorizedHandler,
} from '@/services/api';
import * as authApi from '@/services/authService';

const AuthContext = createContext(null);

export function getRoleHomePath(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'worker') return '/worker/dashboard';
  return '/customer/dashboard';
}

/**
 * Centralized authentication state using in-memory access tokens and
 * HttpOnly cookie-backed session restoration via POST /auth/refresh.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearAccessToken();
      setUser(null);
    });

    let active = true;
    async function restoreSession() {
      try {
        const result = await authApi.refreshSession();
        if (active && result?.user) {
          setUser(result.user);
        }
      } catch {
        if (active) {
          clearAccessToken();
          setUser(null);
        }
      } finally {
        if (active) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const current = await authApi.getCurrentUser();
    setUser(current);
    return current;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAuthLoading,
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [user, isAuthLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
