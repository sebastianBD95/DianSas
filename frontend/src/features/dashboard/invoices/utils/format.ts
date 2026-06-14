import type { InvoiceStatus } from '../types/invoice.types';

export const statusMap: Record<InvoiceStatus, { label: string }> = {
  ok: { label: 'Aceptada DIAN' },
  pend: { label: 'Pendiente' },
  rej: { label: 'Rechazada' },
};

/** Maps the backend `estado` enum onto the UI's three-bucket pill styling. */
export function mapEstado(estado: string): InvoiceStatus {
  if (estado === 'aceptada') return 'ok';
  if (estado === 'rechazada' || estado === 'anulada') return 'rej';
  return 'pend';
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** Formats an ISO date as "01 jun 2026", matching the reference design. */
export function formatInvoiceDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
