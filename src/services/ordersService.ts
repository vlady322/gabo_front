import type { Producto } from '../types/product';
import { apiFetch } from './api';

export interface DetallePedido {
  id_det: number;
  pedido_id: number;
  id_prod: number;
  cantidad: number;
  subtotal: number;
  producto?: Producto;
}

export interface Pedido {
  pedido_id: number;
  numero_orden_dia: number;
  nombre_cliente: string;
  tipo_entrega: string;
  metodo_pago: string;
  total: number;
  estado: string;
  fecha_hora: string;
  id_user: number;
  detalles?: DetallePedido[];
}

export interface CreateOrderPayload {
  nombre_cliente: string;
  tipo_entrega: string;
  metodo_pago: string;
  items: Array<{ id_prod: number; cantidad: number }>;
  reserva_id?: number;
}

export function fetchOrders(filters?: {
  estado?: string;
  hoy?: boolean;
}): Promise<Pedido[]> {
  const params = new URLSearchParams();
  if (filters?.estado) params.set('estado', filters.estado);
  if (filters?.hoy) params.set('hoy', 'true');
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<Pedido[]>(`/orders${query}`);
}

export function createOrder(data: CreateOrderPayload): Promise<Pedido> {
  return apiFetch<Pedido>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateOrderStatus(
  id: number,
  estado: string,
): Promise<Pedido> {
  return apiFetch<Pedido>(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}