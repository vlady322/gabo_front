import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getSession, logout as authLogout } from '../services/authService';
import { registrarLog } from '../services/logService';
import type { SessionUser } from '../types/auth';

interface AuthContextType {
  usuario: SessionUser | null;
  loading: boolean;
  refresh: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUsuario(getSession());
    setLoading(false);

    const handleUnauthorized = () => setUsuario(null);
    window.addEventListener('gabo:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('gabo:unauthorized', handleUnauthorized);
  }, []);

  const refresh = () => setUsuario(getSession());

  const logout = async () => {
    if (usuario) {
      await registrarLog(`Cierre de sesión (${usuario.username})`, 'auth');
    }
    authLogout();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, loading, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}