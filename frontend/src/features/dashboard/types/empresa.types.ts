export interface Empresa {
  id: string;
  tenant_id: string;
  nit: string;
  digito_verificacion: string;
  razon_social: string;
  nombre_comercial: string | null;
  tipo_persona: string;
  regimen_fiscal: string;
  tipo_documento: string;
  direccion: string;
  municipio_codigo: string;
  departamento: string;
  telefono: string | null;
  email: string;
  prefijo_factura: string;
  consecutivo_actual: number;
  habilitada_dian: boolean;
  created_at: string;
}
