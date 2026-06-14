export interface Producto {
  id: string;
  empresa_id: string;
  codigo: string;
  descripcion: string;
  unidad_medida: string;
  precio_unitario: number;
  tipo_impuesto: string;
  porcentaje_iva: number;
  activo: boolean;
  created_at: string;
}

export interface CreateProductoInput {
  empresa_id: string;
  codigo: string;
  descripcion: string;
  unidad_medida?: string;
  precio_unitario: number;
  tipo_impuesto?: string;
  porcentaje_iva?: number;
}

/** Shape consumed by <ProductCard> and the new-invoice line-item picker. */
export interface ProductCardData {
  id: string;
  name: string;
  initials: string;
  code: string;
  price: number;
  taxLabel: string;
  porcentajeIva: number;
  isNew?: boolean;
}
