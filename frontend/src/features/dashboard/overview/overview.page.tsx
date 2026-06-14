import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useEmpresa } from '../context/EmpresaContext';
import { useDashboardData } from '../context/DashboardDataContext';
import { useInvoiceRows } from '../invoices/hooks/useInvoiceRows';
import { useRowActionMenu } from '../invoices/components/RowActionMenuProvider';
import { InvoiceTable } from '../invoices/components/InvoiceTable';
import { recentInvoices } from '../invoices/data/invoices.data';
import { KpiCard } from './components/KpiCard';
import { RevenueChart } from './components/RevenueChart';
import { RecentList } from './components/RecentList';
import type { RecentItem } from './components/RecentList';
import { CheckCircle, Clock, DollarSign, FileText } from '../../../shared/components/Icon/icons';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function OverviewPage() {
  const { empresa } = useEmpresa();
  const { facturas } = useDashboardData();
  const rows = useInvoiceRows();
  const { openMenu } = useRowActionMenu();

  const companyName = empresa?.nombre_comercial || empresa?.razon_social || 'Café del Andén';
  const monthName = MONTHS[new Date().getMonth()];

  const stats = useMemo(() => {
    if (!empresa) {
      return {
        facturado: 18450000,
        facturadoSub: <><span className="trend up">▲ 12,4%</span> vs. mayo</>,
        emitidas: 142,
        emitidasSub: <><span className="trend up">▲ 9</span> esta semana</>,
        porCobrar: 3240000,
        porCobrarSub: '7 facturas pendientes',
        aceptacion: 99.3,
        aceptacionSub: '1 rechazo este mes',
      };
    }
    const now = new Date();
    const facturadoMes = facturas
      .filter((f) => {
        const d = new Date(f.fecha_emision);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, f) => sum + f.total, 0);
    const emitidas = facturas.filter((f) => f.estado !== 'borrador');
    const pendientes = rows.filter((r) => r.status === 'pend');
    const rechazadas = rows.filter((r) => r.status === 'rej');
    const aceptadas = rows.filter((r) => r.status === 'ok');
    const porCobrar = pendientes.reduce((sum, r) => sum + r.amount, 0);
    const aceptacion = emitidas.length > 0 ? (aceptadas.length / emitidas.length) * 100 : 100;
    return {
      facturado: facturadoMes,
      facturadoSub: `${facturas.length} facturas en total`,
      emitidas: emitidas.length,
      emitidasSub: `${pendientes.length} pendientes`,
      porCobrar,
      porCobrarSub: `${pendientes.length} facturas pendientes`,
      aceptacion,
      aceptacionSub: `${rechazadas.length} rechazo(s)`,
    };
  }, [empresa, facturas, rows]);

  const recentItems: RecentItem[] = empresa
    ? rows.slice(0, 5).map((r) => ({ id: r.facturaId, avatar: r.avatar, name: r.client, sub: `${r.date} · ${r.id}`, amount: r.amount }))
    : recentInvoices;

  return (
    <>
      <div className="greet">
        <h1>Hola, Valentina 👋</h1>
        <p>Esto es lo que pasó con {companyName} en {monthName}.</p>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Facturado · mes" value={stats.facturado} prefix="$" icon={DollarSign} variant="g" sub={stats.facturadoSub} />
        <KpiCard label="Facturas emitidas" value={stats.emitidas} icon={FileText} variant="g" sub={stats.emitidasSub} />
        <KpiCard label="Por cobrar" value={stats.porCobrar} prefix="$" icon={Clock} variant="a" sub={stats.porCobrarSub} />
        <KpiCard label="Aceptación DIAN" value={stats.aceptacion} suffix="%" decimals={1} icon={CheckCircle} variant="g" sub={stats.aceptacionSub} />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h3>Facturación 2026</h3>
            <div className="legend">
              <span><i style={{ background: 'var(--green)' }}></i>Cobrado</span>
              <span><i style={{ background: 'var(--gold)' }}></i>Pendiente</span>
            </div>
          </div>
          <RevenueChart />
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Últimos clientes</h3></div>
          <RecentList items={recentItems} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Facturas recientes</h3>
          <Link to="/app/facturas" className="btn-ghost">Ver todas</Link>
        </div>
        <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
          <InvoiceTable rows={rows.slice(0, 5)} onAction={openMenu} />
        </div>
      </div>
    </>
  );
}
