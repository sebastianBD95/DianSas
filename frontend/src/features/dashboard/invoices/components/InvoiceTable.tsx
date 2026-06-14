import { formatCOP } from '../../../../shared/lib/format';
import { statusMap } from '../utils/format';
import { Inbox, MoreVertical } from '../../../../shared/components/Icon/icons';
import type { InvoiceRow } from '../types/invoice.types';

interface InvoiceTableProps {
  rows: InvoiceRow[];
  onAction: (row: InvoiceRow, anchor: HTMLElement) => void;
  emptyMessage?: string;
}

export function InvoiceTable({ rows, onAction, emptyMessage = 'No hay facturas en este estado.' }: InvoiceTableProps) {
  if (rows.length === 0) {
    return (
      <div className="empty show">
        <Inbox />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Documento</th>
          <th>Cliente</th>
          <th>Fecha</th>
          <th>Estado</th>
          <th className="right">Valor</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((inv) => {
          const s = statusMap[inv.status];
          return (
            <tr key={inv.facturaId}>
              <td><span className="td-id">{inv.id}</span></td>
              <td>
                <div className="td-client">
                  <div className="ava">{inv.avatar}</div>
                  <div>
                    <div className="nm">{inv.client}</div>
                    <div className="nit">{inv.nit}</div>
                  </div>
                </div>
              </td>
              <td>{inv.date}</td>
              <td>
                <span className={`pill ${inv.status}`}>
                  <span className="led"></span>{s.label}
                </span>
              </td>
              <td className="right td-amt">{formatCOP(inv.amount)}</td>
              <td className="right">
                <button className="row-act" aria-label="Acciones" onClick={(e) => onAction(inv, e.currentTarget)}>
                  <MoreVertical />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
