export interface Cliente {
  id: string;
  empresa_id: string;
  tipo_documento: string;
  numero_doc: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
  municipio_codigo: string | null;
  created_at: string;
}

export interface CreateClienteInput {
  empresa_id: string;
  tipo_documento: string;
  numero_doc: string;
  nombre: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  municipio_codigo?: string;
}

/** Shape consumed by <ClientCard>. */
export interface ClientCardData {
  id: string;
  name: string;
  initials: string;
  nit: string;
  city?: string;
  invoiceCount: number;
  total: number;
}
