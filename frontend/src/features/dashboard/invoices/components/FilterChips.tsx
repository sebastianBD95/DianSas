import type { InvoiceStatus } from '../types/invoice.types';

export type InvoiceFilter = 'all' | InvoiceStatus;

interface FilterChipsProps {
  counts: Record<InvoiceFilter, number>;
  active: InvoiceFilter;
  onChange: (filter: InvoiceFilter) => void;
}

const FILTERS: { id: InvoiceFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'ok', label: 'Aceptadas' },
  { id: 'pend', label: 'Pendientes' },
  { id: 'rej', label: 'Rechazadas' },
];

export function FilterChips({ counts, active, onChange }: FilterChipsProps) {
  return (
    <div className="chips">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          className={`chip${active === f.id ? ' active' : ''}`}
          onClick={() => onChange(f.id)}
        >
          {f.label} <span className="ct">{counts[f.id]}</span>
        </button>
      ))}
    </div>
  );
}
