CREATE TABLE clientes (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id       UUID NOT NULL REFERENCES empresas(id),
  tipo_documento   TEXT NOT NULL,
  numero_doc       TEXT NOT NULL,
  nombre           TEXT NOT NULL,
  email            TEXT,
  telefono         TEXT,
  direccion        TEXT,
  municipio_codigo TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(empresa_id, tipo_documento, numero_doc)
);
