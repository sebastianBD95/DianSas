import type { ClientCardData } from '../types/client.types';

/** Demo data shown until the tenant has real clients/invoices. */
export const demoClients: ClientCardData[] = [
  { id: 'demo-1', name: 'Café del Andén S.A.S', initials: 'CA', nit: '901.455.302-1', city: 'Bogotá', invoiceCount: 18, total: 22400000 },
  { id: 'demo-2', name: 'Distribuidora Íntegra', initials: 'DI', nit: '900.221.880-4', city: 'Medellín', invoiceCount: 31, total: 58900000 },
  { id: 'demo-3', name: 'Panadería Maíz', initials: 'PM', nit: '901.770.115-2', city: 'Bogotá', invoiceCount: 9, total: 4100000 },
  { id: 'demo-4', name: 'Textiles Sabana S.A.S', initials: 'TS', nit: '830.099.441-7', city: 'Cali', invoiceCount: 24, total: 71200000 },
  { id: 'demo-5', name: 'Gráficas Valle', initials: 'GV', nit: '900.654.201-9', city: 'Cali', invoiceCount: 12, total: 9800000 },
  { id: 'demo-6', name: 'Restaurante La Cosecha', initials: 'RC', nit: '901.302.776-5', city: 'Medellín', invoiceCount: 7, total: 6300000 },
];
