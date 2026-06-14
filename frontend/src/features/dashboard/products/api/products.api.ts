import { apiFetch } from '../../../../shared/lib/api';
import type { CreateProductoInput, Producto } from '../types/product.types';

interface ProductoRaw extends Omit<Producto, 'precio_unitario' | 'porcentaje_iva'> {
  precio_unitario: number | string;
  porcentaje_iva: number | string;
}

function normalize(raw: ProductoRaw): Producto {
  return {
    ...raw,
    precio_unitario: Number(raw.precio_unitario),
    porcentaje_iva: Number(raw.porcentaje_iva),
  };
}

export async function listProductos(empresaId: string): Promise<Producto[]> {
  const rows = await apiFetch<ProductoRaw[]>(`/productos?empresa_id=${empresaId}`);
  return rows.map(normalize);
}

export async function createProducto(input: CreateProductoInput): Promise<Producto> {
  const row = await apiFetch<ProductoRaw>('/productos', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return normalize(row);
}
