import type { SystemLog } from '../types/auth';
import { apiFetch } from './api';

export function fetchLogs(tipo?: string): Promise<SystemLog[]> {
  const query = tipo ? `?tipo=${encodeURIComponent(tipo)}` : '';
  return apiFetch<SystemLog[]>(`/logs${query}`);
}

export async function registrarLog(
  accion: string,
  tipo = 'auth',
): Promise<void> {
  try {
    await apiFetch('/logs', {
      method: 'POST',
      body: JSON.stringify({ accion, tipo }),
    });
  } catch {
    // No bloquear el flujo principal si falla el registro auxiliar del log
  }
}