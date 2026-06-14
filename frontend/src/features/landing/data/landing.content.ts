import type { Plan } from '../../pricing/types/pricing.types';
import type { FaqItemData } from '../../../shared/components/FaqAccordion';

export interface HeroStat {
  id: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export const heroStats: HeroStat[] = [
  { id: 'invoices', value: 12400, suffix: '+', label: 'Facturas emitidas' },
  { id: 'companies', value: 340, label: 'Empresas activas' },
  { id: 'uptime', value: 99.7, decimals: 1, suffix: '%', label: 'Uptime de la plataforma' },
  { id: 'response', value: 2, prefix: '<', suffix: 'h', label: 'Tiempo de respuesta soporte' },
];

export interface TrustBrand {
  name: string;
}

export const trustBrands: TrustBrand[] = [
  { name: 'Andina' },
  { name: 'Verbena' },
  { name: 'Quindío Co.' },
  { name: 'Cumbre' },
  { name: 'Solar' },
  { name: 'Macondo' },
];

export interface FeatureItem {
  id: 'invoice' | 'dashboard' | 'api';
  title: string;
  body: string;
  tag: string;
}

export const features: FeatureItem[] = [
  {
    id: 'invoice',
    title: 'Emite en segundos',
    body: 'El XML UBL 2.1 se genera automáticamente, se firma digitalmente y se envía a la DIAN en tiempo real. Tú solo escribes el monto.',
    tag: 'XML UBL 2.1 · firma digital',
  },
  {
    id: 'dashboard',
    title: 'Dashboard completo',
    body: 'Historial de facturas, clientes, productos y reportes. Filtra, exporta y consulta el estado DIAN de cada documento, todo en un solo lugar.',
    tag: 'Clientes · productos · reportes',
  },
  {
    id: 'api',
    title: 'API para desarrolladores',
    body: 'Integra la facturación electrónica directamente en tu propio sistema con nuestra REST API documentada, webhooks y entorno de pruebas.',
    tag: 'REST · webhooks · sandbox',
  },
];

export interface StepItem {
  number: number;
  title: string;
  body: string;
  time: string;
}

export const steps: StepItem[] = [
  {
    number: 1,
    title: 'Registra tu empresa',
    body: 'Ingresa tu NIT y los datos de habilitación DIAN. Te guiamos paso a paso por el proceso, sin formularios eternos.',
    time: '⏱ 5 minutos',
  },
  {
    number: 2,
    title: 'Crea y emite tu factura',
    body: 'Selecciona el cliente, agrega los ítems y emite. El documento se firma y se envía a la DIAN automáticamente.',
    time: '⏱ 30 segundos',
  },
  {
    number: 3,
    title: 'Tu cliente la recibe',
    body: 'El PDF y el XML llegan al correo de tu cliente al instante. Con CUFE, código QR y validez legal completa.',
    time: '⚡ Automático',
  },
];

/** Compact 4-item feature lists for the dark inline pricing block (shorter than the dedicated Pricing page's 5). */
export const landingPlanFeatures: Record<Plan['id'], string[]> = {
  basico: ['Hasta 50 facturas / mes', '1 empresa', 'Dashboard completo', 'Soporte por email'],
  pro: ['Facturas ilimitadas', 'Hasta 3 empresas', 'Notas crédito y débito', 'Soporte por WhatsApp'],
  empresa: ['Todo ilimitado', 'Acceso completo a la API', 'Empresas ilimitadas', 'Soporte dedicado'],
};

export const landingFaqs: FaqItemData[] = [
  {
    question: '¿Necesito ser Proveedor Tecnológico para usar Emite?',
    answer: 'No. Emite ya está habilitado por la DIAN como Proveedor Tecnológico. Tú solo necesitas tener tu empresa registrada y nosotros nos encargamos de toda la parte técnica de la facturación electrónica.',
  },
  {
    question: '¿Cómo es el proceso de habilitación con DIAN?',
    answer: 'Te guiamos paso a paso dentro de la plataforma. Cargas tus datos, generamos el set de pruebas que exige la DIAN y, una vez aprobado, quedas habilitado para facturar en producción. La mayoría de empresas lo completa el mismo día.',
  },
  {
    question: '¿Puedo facturar el mismo día que me registro?',
    answer: 'En la mayoría de los casos, sí. Si tu empresa ya cuenta con resolución de facturación vigente, puedes empezar a emitir en minutos. Si necesitas habilitarte desde cero, el proceso de pruebas con la DIAN suele tomar unas pocas horas.',
  },
  {
    question: '¿Qué pasa si la DIAN rechaza una factura?',
    answer: 'Te avisamos al instante con el motivo exacto del rechazo, en lenguaje claro. Corriges el dato señalado y la reenvías con un clic. Nuestras validaciones previas evitan la gran mayoría de los rechazos antes de que ocurran.',
  },
  {
    question: '¿Tienen API para integrar con mi propio sistema?',
    answer: 'Sí. El plan Empresa incluye acceso completo a nuestra REST API, con webhooks, llaves de prueba y un entorno sandbox para que integres la facturación en tu software sin afectar tus datos reales.',
  },
  {
    question: '¿Puedo cancelar en cualquier momento?',
    answer: 'Claro. No hay contratos de permanencia ni penalidades. Cancelas desde el panel cuando quieras y conservas el acceso a tu historial de documentos. Empezar es gratis durante 14 días, sin tarjeta de crédito.',
  },
];
