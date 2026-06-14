import type { Plan, CompareGroup, FaqItemData } from '../types/pricing.types';

export const plans: Plan[] = [
  {
    id: 'basico',
    name: 'Básico',
    description: 'Para profesionales independientes que empiezan a facturar.',
    monthlyPrice: 49000,
    annualPrice: 39200,
    ctaLabel: 'Empezar gratis',
    ctaVariant: 'ghost',
    featuresLabel: 'Incluye',
    features: [
      { text: 'Hasta 50 facturas / mes' },
      { text: '1 empresa' },
      { text: 'Dashboard completo' },
      { text: 'Envío automático por email' },
      { text: 'Soporte por email' },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Para negocios en crecimiento que facturan todos los días.',
    monthlyPrice: 99000,
    annualPrice: 79200,
    featured: true,
    ctaLabel: 'Empezar gratis',
    ctaVariant: 'primary',
    featuresLabel: 'Todo lo de Básico, más',
    features: [
      { text: 'Facturas ilimitadas' },
      { text: 'Hasta 3 empresas' },
      { text: 'Notas crédito y débito' },
      { text: 'Reportes y exportación' },
      { text: 'Soporte por WhatsApp' },
    ],
  },
  {
    id: 'empresa',
    name: 'Empresa',
    description: 'Para equipos y desarrolladores que integran facturación.',
    monthlyPrice: 249000,
    annualPrice: 199200,
    ctaLabel: 'Hablar con ventas',
    ctaVariant: 'ghost',
    featuresLabel: 'Todo lo de Pro, más',
    features: [
      { text: 'Empresas y usuarios ilimitados' },
      { text: 'Acceso completo a la API' },
      { text: 'Webhooks y entorno sandbox' },
      { text: 'Gerente de cuenta dedicado' },
      { text: 'SLA de soporte prioritario' },
    ],
  },
];

export const compareGroups: CompareGroup[] = [
  {
    title: 'Facturación',
    rows: [
      { feature: 'Facturas por mes', basico: { type: 'text', value: '50' }, pro: { type: 'text', value: 'Ilimitadas' }, empresa: { type: 'text', value: 'Ilimitadas' } },
      { feature: 'XML UBL 2.1 firmado', basico: { type: 'check' }, pro: { type: 'check' }, empresa: { type: 'check' } },
      { feature: 'Envío automático por email', basico: { type: 'check' }, pro: { type: 'check' }, empresa: { type: 'check' } },
      { feature: 'Notas crédito y débito', basico: { type: 'dash' }, pro: { type: 'check' }, empresa: { type: 'check' } },
    ],
  },
  {
    title: 'Empresas y usuarios',
    rows: [
      { feature: 'Empresas (NIT)', basico: { type: 'text', value: '1' }, pro: { type: 'text', value: '3' }, empresa: { type: 'text', value: 'Ilimitadas' } },
      { feature: 'Usuarios del equipo', basico: { type: 'text', value: '1' }, pro: { type: 'text', value: '5' }, empresa: { type: 'text', value: 'Ilimitados' } },
      { feature: 'Roles y permisos', basico: { type: 'dash' }, pro: { type: 'check' }, empresa: { type: 'check' } },
    ],
  },
  {
    title: 'Reportes e integraciones',
    rows: [
      { feature: 'Reportes y exportación', basico: { type: 'dash' }, pro: { type: 'check' }, empresa: { type: 'check' } },
      { feature: 'API REST y webhooks', basico: { type: 'dash' }, pro: { type: 'dash' }, empresa: { type: 'check' } },
      { feature: 'Entorno sandbox', basico: { type: 'dash' }, pro: { type: 'dash' }, empresa: { type: 'check' } },
    ],
  },
  {
    title: 'Soporte',
    rows: [
      { feature: 'Canal de soporte', basico: { type: 'text', value: 'Email' }, pro: { type: 'text', value: 'WhatsApp' }, empresa: { type: 'text', value: 'Dedicado' } },
      { feature: 'Tiempo de respuesta', basico: { type: 'text', value: '< 24 h' }, pro: { type: 'text', value: '< 2 h' }, empresa: { type: 'text', value: 'SLA prioritario' } },
    ],
  },
];

export const pricingFaqs: FaqItemData[] = [
  {
    question: '¿El precio incluye IVA?',
    answer: 'Los precios mostrados son antes de IVA. Al momento del pago verás el valor total con el IVA correspondiente, y recibes tu propia factura electrónica de Emite por la suscripción.',
  },
  {
    question: '¿Puedo cambiar de plan después?',
    answer: 'Sí, en cualquier momento. Al subir de plan se aplica el valor prorrateado de inmediato; al bajar, el cambio toma efecto en tu siguiente ciclo de facturación. Tus documentos y datos se conservan siempre.',
  },
  {
    question: '¿Qué pasa si supero el límite de facturas?',
    answer: 'En el plan Básico te avisamos cuando te acercas a las 50 facturas del mes. Si necesitas más, puedes pasar al plan Pro con facturas ilimitadas sin perder nada de tu información.',
  },
  {
    question: '¿El descuento anual cómo funciona?',
    answer: 'Al elegir facturación anual obtienes un 20% de descuento sobre el precio mensual: pagas una sola vez al año el equivalente a 12 meses con el descuento aplicado. Es la opción más económica.',
  },
  {
    question: '¿Hay permanencia o cláusulas ocultas?',
    answer: 'Ninguna. No firmas contratos de permanencia ni pagas penalidades por cancelar. Empiezas con 14 días gratis sin tarjeta de crédito y decides cuando quieras.',
  },
  {
    question: '¿Qué medios de pago aceptan?',
    answer: 'Aceptamos tarjetas de crédito y débito, PSE y transferencia bancaria. En el plan Empresa también ofrecemos facturación corporativa con pago a 30 días.',
  },
];

export const formatCOP = (value: number) => value.toLocaleString('es-CO');
