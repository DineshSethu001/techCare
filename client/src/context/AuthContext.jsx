import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/admin';
import { setUnauthorizedHandler } from '@/api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | authed | anon
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    authApi
      .me()
      .then((a) => alive && (setAdmin(a), setStatus('authed')))
      .catch(() => alive && (setAdmin(null), setStatus('anon')));
    return () => {
      alive = false;
    };
  }, []);

  // Any 401 from an admin endpoint: drop the session and go to the login page.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAdmin(null);
      setStatus('anon');
      const next = window.location.pathname + window.location.search;
      navigate(`/admin/login?expired=1&next=${encodeURIComponent(next)}`, { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  const login = useCallback(async (body) => {
    const a = await authApi.login(body);
    setAdmin(a);
    setStatus('authed');
    return a;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setAdmin(null);
      setStatus('anon');
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  const value = useMemo(
    () => ({
      admin,
      status,
      login,
      logout,
      isManager: admin && ['superadmin', 'admin'].includes(admin.role),
      isSuperadmin: admin?.role === 'superadmin',
    }),
    [admin, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
