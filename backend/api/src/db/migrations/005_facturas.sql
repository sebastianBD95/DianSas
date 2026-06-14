CREATE TABLE facturas (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id        UUID NOT NULL REFERENCES empresas(id),
  cliente_id        UUID NOT NULL REFERENCES clientes(id),

  prefijo           TEXT NOT NULL,
  consecutivo       INT NOT NULL,
  numero            TEXT NOT NULL,

  fecha_emision     TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_vencimiento TIMESTAMPTZ,

  subtotal          NUMERIC(18,2) NOT NULL,
  total_iva         NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_inc         NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_descuento   NUMERIC(18,2) NOT NULL DEFAULT 0,
  total             NUMERIC(18,2) NOT NULL,

  cufe              TEXT,
  xml_firmado       TEXT,
  pdf_path          TEXT,
  estado            TEXT NOT NULL DEFAULT 'borrador',
  dian_response     JSONB,
  dian_error        TEXT,

  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, prefijo, consecutivo)
);

CREATE TABLE factura_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factura_id      UUID NOT NULL REFERENCES facturas(id) ON DELETE CASCADE,
  producto_id     UUID REFERENCES productos(id),
  descripcion     TEXT NOT NULL,
  cantidad        NUMERIC(18,4) NOT NULL,
  precio_unitario NUMERIC(18,2) NOT NULL,
  porcentaje_iva  NUMERIC(5,2) NOT NULL DEFAULT 19.00,
  valor_iva       NUMERIC(18,2) NOT NULL,
  descuento       NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_linea     NUMERIC(18,2) NOT NULL,
  orden           INT NOT NULL DEFAULT 1
);
