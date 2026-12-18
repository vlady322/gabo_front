export interface Categoria {
  id_cat: number;
  nombre: string;
}

export interface Producto {
  id_prod: number;
  nombre: string;
  precio: number;
  disponible: boolean;
  id_cat: number;
  img_url: string | null;
  categoria?: Categoria;
}