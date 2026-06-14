export function formatCOP(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-CO');
}

export function initials(name: string, max = 2): string {
  const cleaned = name.replace(/[·.].*$/, '').trim();
  const parts = cleaned.split(/\s+/).slice(0, max);
  const result = parts.map((w) => w[0]).join('').toUpperCase();
  return result || '—';
}
