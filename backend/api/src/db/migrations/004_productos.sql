CREATE TABLE productos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID NOT NULL REFERENCES empresas(id),
  codigo          TEXT NOT NULL,
  descripcion     TEXT NOT NULL,
  unidad_medida   TEXT NOT NULL DEFAULT '94',
  precio_unitario NUMERIC(18,2) NOT NULL,
  tipo_impuesto   TEXT NOT NULL DEFAULT '01',
  porcentaje_iva  NUMERIC(5,2) NOT NULL DEFAULT 19.00,
  activo          BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, codigo)
);
