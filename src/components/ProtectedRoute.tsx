import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Rol } from '../types/auth';

interface Props { children: ReactNode; allowedRoles?: Rol[]; }

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { usuario, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="auth-loading">Cargando…</div>;
  if (!usuario) return <Navigate to="/login" replace state={{ from: location }} />;
  if (allowedRoles && !allowedRoles.includes(usuario.rol)) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}