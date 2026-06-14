import { useMemo } from 'react';
import { useEmpresa } from '../context/EmpresaContext';
import { useDashboardData } from '../context/DashboardDataContext';
import { ClientCard } from './components/ClientCard';
import { demoClients } from './data/clients.data';
import { initials } from '../../../shared/lib/format';
import type { ClientCardData } from './types/client.types';

export function ClientsPage() {
  const { empresa } = useEmpresa();
  const { clientes, facturas } = useDashboardData();

  const cards: ClientCardData[] = useMemo(() => {
    if (!empresa) return demoClients;
    return clientes.map((c) => {
      const clientFacturas = facturas.filter((f) => f.cliente_id === c.id);
      return {
        id: c.id,
        name: c.nombre,
        initials: initials(c.nombre),
        nit: c.numero_doc,
        invoiceCount: clientFacturas.length,
        total: clientFacturas.reduce((sum, f) => sum + f.total, 0),
      };
    });
  }, [empresa, clientes, facturas]);

  return (
    <div className="cli-grid">
      {cards.map((c) => <ClientCard key={c.id} client={c} />)}
    </div>
  );
}
