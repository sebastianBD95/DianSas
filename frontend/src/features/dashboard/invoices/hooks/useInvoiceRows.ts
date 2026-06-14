import { useMemo } from 'react';
import { useEmpresa } from '../../context/EmpresaContext';
import { useDashboardData } from '../../context/DashboardDataContext';
import { initials } from '../../../../shared/lib/format';
import { demoInvoices } from '../data/invoices.data';
import { formatInvoiceDate, mapEstado } from '../utils/format';
import type { InvoiceRow } from '../types/invoice.types';

/** Builds the table rows for the invoices view, joining facturas with clientes. */
export function useInvoiceRows(): InvoiceRow[] {
  const { empresa } = useEmpresa();
  const { clientes, facturas } = useDashboardData();

  return useMemo(() => {
    if (!empresa) return demoInvoices;
    const clienteMap = new Map(clientes.map((c) => [c.id, c]));
    return facturas.map((f) => {
      const cliente = clienteMap.get(f.cliente_id);
      const name = cliente?.nombre ?? 'Cliente';
      return {
        id: f.numero,
        facturaId: f.id,
        client: name,
        nit: cliente?.numero_doc ?? '—',
        avatar: initials(name),
        date: formatInvoiceDate(f.fecha_emision),
        amount: f.total,
        status: mapEstado(f.estado),
        cufe: f.cufe,
        pdfPath: f.pdf_path,
        source: 'real' as const,
      };
    });
  }, [empresa, clientes, facturas]);
}
