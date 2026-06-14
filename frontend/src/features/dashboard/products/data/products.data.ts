import type { ProductCardData } from '../types/product.types';

/** Demo catalog shown until the tenant has real products. */
export const demoProducts: ProductCardData[] = [
  { id: 'demo-1', name: 'Plan de hosting mensual', initials: 'PH', code: 'SRV-001', price: 210000, taxLabel: 'IVA 19%', porcentajeIva: 19 },
  { id: 'demo-2', name: 'Diseño de identidad', initials: 'DI', code: 'SRV-014', price: 640000, taxLabel: 'IVA 19%', porcentajeIva: 19 },
  { id: 'demo-3', name: 'Consultoría por hora', initials: 'CH', code: 'SRV-022', price: 120000, taxLabel: 'IVA 19%', porcentajeIva: 19 },
  { id: 'demo-4', name: 'Mantenimiento web', initials: 'MW', code: 'SRV-008', price: 350000, taxLabel: 'IVA 19%', porcentajeIva: 19 },
  { id: 'demo-5', name: 'Café en grano · kg', initials: 'CG', code: 'PRD-101', price: 38000, taxLabel: 'IVA 5%', porcentajeIva: 5 },
  { id: 'demo-6', name: 'Suscripción anual', initials: 'SA', code: 'SRV-030', price: 2100000, taxLabel: 'IVA 19%', porcentajeIva: 19 },
];
