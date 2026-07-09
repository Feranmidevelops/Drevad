import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setAccessToken, attemptRefresh, logoutRequest } from '../lib/api';

const AuthContext = createContext(null);

const ADMIN_ROLES = ['super_admin', 'sales_admin', 'finance_admin'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      // No stored token to check anymore - the only way to know if a
      // session exists is to ask the server to redeem the refresh cookie.
      const token = await attemptRefresh();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await api.get('/auth/me');
        setUser(user);
      } catch {
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    }
    bootstrap();
  }, []);

  const login = useCallback(async (email, password) => {
    const { accessToken, user } = await api.post('/auth/login', { email, password }, { auth: false });
    setAccessToken(accessToken);
    setUser(user);
    return user;
  }, []);

  // Deliberately does not sign the user in - the account is created, then
  // the caller (Signup.jsx) sends them to /login to sign in themselves.
  const register = useCallback(async (name, email, password) => {
    const { user } = await api.post('/auth/register', { name, email, password }, { auth: false });
    return user;
  }, []);

  const adminLogin = useCallback(async (email, password) => {
    const { accessToken, user } = await api.post('/auth/admin-login', { email, password }, { auth: false });
    setAccessToken(accessToken);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { user } = await api.get('/auth/me');
    setUser(user);
    return user;
  }, []);

  const isAdmin = !!user && ADMIN_ROLES.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, adminLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
