import { formatCOP } from '../../../../shared/lib/format';
import type { ClientCardData } from '../types/client.types';

export function ClientCard({ client }: { client: ClientCardData }) {
  return (
    <div className="pcard">
      <div className="ava">{client.initials}</div>
      <div className="n">{client.name}</div>
      <div className="meta">NIT {client.nit}{client.city ? ` · ${client.city}` : ''}</div>
      <div className="foot">
        <span className="tag">{client.invoiceCount} facturas</span>
        <span className="price">{formatCOP(client.total)}</span>
      </div>
    </div>
  );
}
