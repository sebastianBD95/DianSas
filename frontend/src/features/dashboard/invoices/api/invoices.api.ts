import { apiFetch, API_BASE_URL, getToken, ApiError } from '../../../../shared/lib/api';
import type { CreateFacturaInput, Factura, FacturaConItems, FacturaItem } from '../types/invoice.types';

const DECIMAL_FACTURA_FIELDS = ['subtotal', 'total_iva', 'total_inc', 'total_descuento', 'total'] as const;
const DECIMAL_ITEM_FIELDS = ['cantidad', 'precio_unitario', 'porcentaje_iva', 'valor_iva', 'descuento', 'total_linea'] as const;

type FacturaRaw = Omit<Factura, (typeof DECIMAL_FACTURA_FIELDS)[number]> &
  Record<(typeof DECIMAL_FACTURA_FIELDS)[number], number | string>;

type FacturaItemRaw = Omit<FacturaItem, (typeof DECIMAL_ITEM_FIELDS)[number]> &
  Record<(typeof DECIMAL_ITEM_FIELDS)[number], number | string>;

type FacturaConItemsRaw = FacturaRaw & { items: FacturaItemRaw[] };

function normalizeFactura(raw: FacturaRaw): Factura {
  const out = { ...raw } as unknown as Factura;
  for (const field of DECIMAL_FACTURA_FIELDS) {
    (out as unknown as Record<string, number>)[field] = Number(raw[field]);
  }
  return out;
}

function normalizeItem(raw: FacturaItemRaw): FacturaItem {
  const out = { ...raw } as unknown as FacturaItem;
  for (const field of DECIMAL_ITEM_FIELDS) {
    (out as unknown as Record<string, number>)[field] = Number(raw[field]);
  }
  return out;
}

function normalizeFacturaConItems(raw: FacturaConItemsRaw): FacturaConItems {
  return { ...normalizeFactura(raw), items: raw.items.map(normalizeItem) };
}

export async function listFacturas(empresaId: string, estado?: string): Promise<Factura[]> {
  const params = new URLSearchParams({ empresa_id: empresaId });
  if (estado) params.set('estado', estado);
  const rows = await apiFetch<FacturaRaw[]>(`/facturas?${params.toString()}`);
  return rows.map(normalizeFactura);
}

export async function createFactura(input: CreateFacturaInput): Promise<FacturaConItems> {
  const row = await apiFetch<FacturaConItemsRaw>('/facturas', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return normalizeFacturaConItems(row);
}

export async function emitirFactura(id: string): Promise<FacturaConItems> {
  const row = await apiFetch<FacturaConItemsRaw>(`/facturas/${id}/emitir`, { method: 'POST' });
  return normalizeFacturaConItems(row);
}

export async function anularFactura(id: string): Promise<void> {
  await apiFetch<void>(`/facturas/${id}/anular`, { method: 'POST' });
}

/** Downloads the signed PDF for an emitted invoice (requires Bearer auth, so it can't use window.open). */
export async function downloadFacturaPdf(id: string, numero: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}/facturas/${id}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new ApiError(res.statusText, res.status);

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${numero}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
