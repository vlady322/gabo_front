import type { Usuario } from '../types/auth';
import { apiFetch } from './api';

export interface AsistenciaRecord {
  id_asistencia: number;
  id_user: number;
  fecha: string;
  estado: string;
  hora_registro: string;
  usuario?: Pick<
    Usuario,
    'id_user' | 'nombre' | 'ap_pat' | 'ap_mat' | 'username' | 'rol'
  >;
}

export interface SolicitudAusencia {
  id_solicitud: number;
  id_user: number;
  tipo: string;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string | null;
  estado: 'pendiente' | 'aprobada' | 'rechazada' | string;
  fecha_solicitud: string;
  usuario?: Pick<
    Usuario,
    'id_user' | 'nombre' | 'ap_pat' | 'ap_mat' | 'username' | 'rol'
  >;
}

export function fetchAttendance(filters?: {
  fecha?: string;
  id_user?: number;
}): Promise<AsistenciaRecord[]> {
  const params = new URLSearchParams();
  if (filters?.fecha) params.set('fecha', filters.fecha);
  if (filters?.id_user !== undefined) {
    params.set('id_user', String(filters.id_user));
  }
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<AsistenciaRecord[]>(`/attendance${query}`);
}

export function createAttendance(data: {
  id_user?: number;
  fecha?: string;
  estado: string;
  hora_registro?: string;
}): Promise<AsistenciaRecord> {
  return apiFetch<AsistenciaRecord>('/attendance', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateAttendance(
  id: number,
  data: { estado?: string; fecha?: string; hora_registro?: string },
): Promise<AsistenciaRecord> {
  return apiFetch<AsistenciaRecord>(`/attendance/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function fetchAbsenceRequests(filters?: {
  estado?: string;
  id_user?: number;
}): Promise<SolicitudAusencia[]> {
  const params = new URLSearchParams();
  if (filters?.estado) params.set('estado', filters.estado);
  if (filters?.id_user !== undefined) {
    params.set('id_user', String(filters.id_user));
  }
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<SolicitudAusencia[]>(`/attendance/absences${query}`);
}

export function updateAbsenceRequest(
  id: number,
  data: { estado: 'aprobada' | 'rechazada' | 'pendiente' },
): Promise<SolicitudAusencia> {
  return apiFetch<SolicitudAusencia>(`/attendance/absences/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}