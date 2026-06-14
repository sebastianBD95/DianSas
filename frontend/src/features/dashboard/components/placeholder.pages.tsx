import { ArrowLeftRight, BarChart, Settings } from '../../../shared/components/Icon/icons';
import { PlaceholderView } from './PlaceholderView';

export function ReportesPage() {
  return (
    <PlaceholderView
      icon={BarChart}
      title="Reportes y analítica"
      description="Genera reportes de IVA, ventas por cliente, retenciones y exporta tus documentos para el contador. Disponible en tu plan Pro."
    />
  );
}

export function ApiPage() {
  return (
    <PlaceholderView
      icon={ArrowLeftRight}
      title="API & Webhooks"
      description="Integra la facturación electrónica en tu propio sistema con nuestra REST API, llaves de prueba y entorno sandbox. Requiere plan Empresa."
    />
  );
}

export function AjustesPage() {
  return (
    <PlaceholderView
      icon={Settings}
      title="Ajustes de la cuenta"
      description="Configura los datos de tu empresa, resolución DIAN, numeración de facturas, usuarios y métodos de pago."
    />
  );
}
