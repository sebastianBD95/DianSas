import { useMemo, useState } from 'react';
import { useRowActionMenu } from './components/RowActionMenuProvider';
import { InvoiceTable } from './components/InvoiceTable';
import { FilterChips } from './components/FilterChips';
import type { InvoiceFilter } from './components/FilterChips';
import { useInvoiceRows } from './hooks/useInvoiceRows';
import { Download, Filter } from '../../../shared/components/Icon/icons';

export function InvoicesPage() {
  const rows = useInvoiceRows();
  const { openMenu } = useRowActionMenu();
  const [filter, setFilter] = useState<InvoiceFilter>('all');

  const counts = useMemo(
    () => ({
      all: rows.length,
      ok: rows.filter((r) => r.status === 'ok').length,
      pend: rows.filter((r) => r.status === 'pend').length,
      rej: rows.filter((r) => r.status === 'rej').length,
    }),
    [rows],
  );

  const filtered = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  return (
    <>
      <div className="toolbar">
        <FilterChips counts={counts} active={filter} onChange={setFilter} />
        <div className="spacer"></div>
        <button className="btn-ghost"><Filter />Filtrar</button>
        <button className="btn-ghost"><Download />Exportar</button>
      </div>
      <div className="table-wrap">
        <InvoiceTable rows={filtered} onAction={openMenu} />
      </div>
    </>
  );
}
