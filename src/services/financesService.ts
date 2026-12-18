import { apiFetch } from './api';

export interface Suministro {
  id_sum: number;
  descripcion: string;
  costo: number;
  fecha_compra: string;
  id_user: number;
  usuario?: {
    id_user: number;
    nombre: string;
    ap_pat: string;
    username: string;
  };
}

export interface GastoOperativo {
  id_gasto: number;
  descripcion: string;
  monto: number;
  fecha: string;
  id_user: number;
  usuario?: {
    id_user: number;
    nombre: string;
    ap_pat: string;
    username: string;
  };
}

export function fetchSupplies(): Promise<Suministro[]> {
  return apiFetch<Suministro[]>('/supplies');
}

export function createSupply(data: {
  descripcion: string;
  costo: number;
  fecha_compra?: string;
}): Promise<Suministro> {
  return apiFetch<Suministro>('/supplies', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteSupply(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/supplies/${id}`, {
    method: 'DELETE',
  });
}

export function fetchExpenses(): Promise<GastoOperativo[]> {
  return apiFetch<GastoOperativo[]>('/expenses');
}

export function createExpense(data: {
  descripcion: string;
  monto: number;
  fecha?: string;
}): Promise<GastoOperativo> {
  return apiFetch<GastoOperativo>('/expenses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteExpense(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/expenses/${id}`, {
    method: 'DELETE',
  });
}