import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import { getErrorMessage } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setAdmin(data.admin))
      .catch((error) => {
        if (error.response?.status !== 401) console.error(getErrorMessage(error));
        setAdmin(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const value = useMemo(
    () => ({
      admin,
      checking,
      async login(credentials) {
        const { data } = await api.post('/auth/login', credentials);
        setAdmin(data.admin);
        return data.admin;
      },
      async logout() {
        await api.post('/auth/logout');
        setAdmin(null);
      },
    }),
    [admin, checking],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
