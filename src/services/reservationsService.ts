import { apiFetch } from './api';
import type { Pedido } from './ordersService';

export interface Reserva {
  id_reserva: number;
  nombre_cliente: string;
  telefono: string;
  cantidad_personas: number;
  fecha_reserva: string;
  hora_reserva: string;
  estado: string;
  notas: string | null;
  pedido_id: number | null;
  pedido?: Pedido | null;
}

export interface CreateReservationPayload {
  nombre_cliente: string;
  telefono: string;
  cantidad_personas: number;
  fecha_reserva: string;
  hora_reserva: string;
  notas?: string;
}

export function createPublicReservation(
  data: CreateReservationPayload,
): Promise<Reserva> {
  return apiFetch<Reserva>('/reservations', {
    method: 'POST',
    auth: false,
    body: JSON.stringify(data),
  });
}

export function fetchReservations(filters?: {
  fecha?: string;
  estado?: string;
}): Promise<Reserva[]> {
  const params = new URLSearchParams();
  if (filters?.fecha) params.set('fecha', filters.fecha);
  if (filters?.estado) params.set('estado', filters.estado);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<Reserva[]>(`/reservations${query}`);
}

export function updateReservation(
  id: number,
  data: Partial<CreateReservationPayload> & {
    estado?: string;
    pedido_id?: number | null;
  },
): Promise<Reserva> {
  return apiFetch<Reserva>(`/reservations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}