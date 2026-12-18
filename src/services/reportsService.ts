import { apiFetch } from './api';

export interface ReportSummary {
  rango: {
    fecha_inicio: string | null;
    fecha_fin: string | null;
  };
  resumen: {
    totalPedidos: number;
    ingresosTotales: number;
    totalSuministros: number;
    totalGastos: number;
    egresosTotales: number;
    balanceNeto: number;
    ticketPromedio: number;
  };
  porMetodoPago: Array<{
    metodo_pago: string;
    cantidad: number;
    total: number;
  }>;
  porTipoEntrega: Array<{
    tipo_entrega: string;
    cantidad: number;
    total: number;
  }>;
}

export interface TopProductItem {
  id_prod: number;
  nombre: string;
  unidadesVendidas: number;
  totalGenerado: number;
}

export interface DailySalesItem {
  fecha: string;
  pedidos: number;
  total: number;
}

function buildDateQuery(filters?: {
  fecha_inicio?: string;
  fecha_fin?: string;
  limit?: number;
}): string {
  const params = new URLSearchParams();
  if (filters?.fecha_inicio) params.set('fecha_inicio', filters.fecha_inicio);
  if (filters?.fecha_fin) params.set('fecha_fin', filters.fecha_fin);
  if (filters?.limit !== undefined) params.set('limit', String(filters.limit));
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function fetchReportSummary(filters?: {
  fecha_inicio?: string;
  fecha_fin?: string;
}): Promise<ReportSummary> {
  return apiFetch<ReportSummary>(
    `/reports/summary${buildDateQuery(filters)}`,
  );
}

export function fetchTopProducts(filters?: {
  fecha_inicio?: string;
  fecha_fin?: string;
  limit?: number;
}): Promise<TopProductItem[]> {
  return apiFetch<TopProductItem[]>(
    `/reports/top-products${buildDateQuery(filters)}`,
  );
}

export function fetchDailySales(filters?: {
  fecha_inicio?: string;
  fecha_fin?: string;
}): Promise<DailySalesItem[]> {
  return apiFetch<DailySalesItem[]>(
    `/reports/daily-sales${buildDateQuery(filters)}`,
  );
}