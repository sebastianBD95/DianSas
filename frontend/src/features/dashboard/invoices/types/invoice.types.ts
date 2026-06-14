export type InvoiceStatus = 'ok' | 'pend' | 'rej';

export interface Factura {
  id: string;
  empresa_id: string;
  cliente_id: string;
  prefijo: string;
  consecutivo: number;
  numero: string;
  fecha_emision: string;
  fecha_vencimiento: string | null;
  subtotal: number;
  total_iva: number;
  total_inc: number;
  total_descuento: number;
  total: number;
  cufe: string | null;
  xml_firmado: string | null;
  pdf_path: string | null;
  estado: string;
  dian_response: unknown;
  dian_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface FacturaItem {
  id: string;
  factura_id: string;
  producto_id: string | null;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  porcentaje_iva: number;
  valor_iva: number;
  descuento: number;
  total_linea: number;
  orden: number;
}

export interface FacturaConItems extends Factura {
  items: FacturaItem[];
}

export interface CreateFacturaItemInput {
  producto_id?: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  porcentaje_iva?: number;
  descuento?: number;
}

export interface CreateFacturaInput {
  empresa_id: string;
  cliente_id: string;
  fecha_vencimiento?: string;
  items: CreateFacturaItemInput[];
}

/** Shape consumed by <InvoiceTable> rows. */
export interface InvoiceRow {
  id: string;
  facturaId: string;
  client: string;
  nit: string;
  avatar: string;
  date: string;
  amount: number;
  status: InvoiceStatus;
  cufe: string | null;
  pdfPath: string | null;
  source: 'demo' | 'real';
}
