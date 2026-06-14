import type { InvoiceRow } from '../types/invoice.types';

/** Demo invoices shown until the tenant has real facturas. */
export const demoInvoices: InvoiceRow[] = [
  { id: 'FE-1042', facturaId: 'demo-FE-1042', client: 'Café del Andén S.A.S', nit: '901.455.302-1', avatar: 'CA', date: '01 jun 2026', amount: 1011500, status: 'ok', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1041', facturaId: 'demo-FE-1041', client: 'Distribuidora Íntegra', nit: '900.221.880-4', avatar: 'DI', date: '31 may 2026', amount: 2380000, status: 'ok', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1040', facturaId: 'demo-FE-1040', client: 'Panadería Maíz', nit: '901.770.115-2', avatar: 'PM', date: '31 may 2026', amount: 465000, status: 'pend', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1039', facturaId: 'demo-FE-1039', client: 'Textiles Sabana S.A.S', nit: '830.099.441-7', avatar: 'TS', date: '30 may 2026', amount: 5120000, status: 'ok', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1038', facturaId: 'demo-FE-1038', client: 'Gráficas Valle', nit: '900.654.201-9', avatar: 'GV', date: '29 may 2026', amount: 880000, status: 'ok', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1037', facturaId: 'demo-FE-1037', client: 'Restaurante La Cosecha', nit: '901.302.776-5', avatar: 'RC', date: '28 may 2026', amount: 1740000, status: 'rej', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1036', facturaId: 'demo-FE-1036', client: 'Inversiones Quindío', nit: '900.118.443-2', avatar: 'IQ', date: '27 may 2026', amount: 3960000, status: 'pend', cufe: null, pdfPath: null, source: 'demo' },
  { id: 'FE-1035', facturaId: 'demo-FE-1035', client: 'Ferretería El Tornillo', nit: '901.009.554-8', avatar: 'FT', date: '26 may 2026', amount: 612000, status: 'ok', cufe: null, pdfPath: null, source: 'demo' },
];

/** Mini-list of recent invoices for the overview view. */
export const recentInvoices = [
  { id: 'demo-FE-1042', avatar: 'CA', name: 'Café del Andén', sub: 'Hace 2 horas · FE-1042', amount: 1011500 },
  { id: 'demo-FE-1041', avatar: 'DI', name: 'Distribuidora Íntegra', sub: 'Ayer · FE-1041', amount: 2380000 },
  { id: 'demo-FE-1040', avatar: 'PM', name: 'Panadería Maíz', sub: 'Ayer · FE-1040', amount: 465000 },
  { id: 'demo-FE-1039', avatar: 'TS', name: 'Textiles Sabana', sub: '30 may · FE-1039', amount: 5120000 },
  { id: 'demo-FE-1038', avatar: 'GV', name: 'Gráficas Valle', sub: '29 may · FE-1038', amount: 880000 },
];
