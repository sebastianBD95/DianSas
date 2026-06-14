import type { ComponentType } from 'react';
import { Grid, FileText, Users, Package, BarChart, FileEdit, ArrowLeftRight, Settings } from '../../../shared/components/Icon/icons';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: ComponentType;
  end?: boolean;
  badge?: number;
}

export const primaryNav: NavItem[] = [
  { id: 'resumen', label: 'Resumen', path: '/app', icon: Grid, end: true },
  { id: 'facturas', label: 'Facturas', path: '/app/facturas', icon: FileText, badge: 8 },
  { id: 'clientes', label: 'Clientes', path: '/app/clientes', icon: Users },
  { id: 'productos', label: 'Productos', path: '/app/productos', icon: Package },
  { id: 'reportes', label: 'Reportes', path: '/app/reportes', icon: BarChart },
  { id: 'plantilla', label: 'Plantilla', path: '/app/plantilla', icon: FileEdit },
];

export const accountNav: NavItem[] = [
  { id: 'api', label: 'API & Webhooks', path: '/app/api', icon: ArrowLeftRight },
  { id: 'ajustes', label: 'Ajustes', path: '/app/ajustes', icon: Settings },
];

export const viewTitles: Record<string, string> = {
  resumen: 'Resumen',
  facturas: 'Facturas',
  clientes: 'Clientes',
  productos: 'Productos',
  reportes: 'Reportes',
  plantilla: 'Plantilla',
  api: 'API & Webhooks',
  ajustes: 'Ajustes',
};
