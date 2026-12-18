import type { Categoria, Producto } from '../types/product';
import { apiFetch, apiUpload } from './api';

export function fetchCategories(): Promise<Categoria[]> {
  return apiFetch<Categoria[]>('/categories', { auth: false });
}

export function fetchProducts(filters?: {
  id_cat?: number;
  disponible?: boolean;
}): Promise<Producto[]> {
  const params = new URLSearchParams();
  if (filters?.id_cat !== undefined) {
    params.set('id_cat', String(filters.id_cat));
  }
  if (filters?.disponible !== undefined) {
    params.set('disponible', String(filters.disponible));
  }
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<Producto[]>(`/products${query}`, { auth: false });
}

export interface SaveProductPayload {
  nombre: string;
  precio: number;
  disponible?: boolean;
  id_cat: number;
  img_url?: string;
}

export function createProduct(data: SaveProductPayload): Promise<Producto> {
  return apiFetch<Producto>('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateProduct(
  id: number,
  data: Partial<SaveProductPayload>,
): Promise<Producto> {
  return apiFetch<Producto>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteProduct(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/products/${id}`, {
    method: 'DELETE',
  });
}

export function uploadProductImage(file: File): Promise<{ img_url: string }> {
  return apiUpload<{ img_url: string }>('/products/upload', file);
}