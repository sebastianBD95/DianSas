import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { NewInvoiceModal } from './invoices/components/NewInvoiceModal';
import { RowActionMenuProvider } from './invoices/components/RowActionMenuProvider';
import { ToastProvider } from '../../shared/components/Toast';
import { EmpresaProvider, useEmpresa } from './context/EmpresaContext';
import { DashboardDataProvider, useDashboardData } from './context/DashboardDataContext';
import { isAuthenticated } from '../../shared/lib/api';
import type { DashboardOutletContext } from './types/outlet.types';
import './dashboard.css';

function DashboardShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const { empresa } = useEmpresa();
  const { clientes, productos, addFactura } = useDashboardData();

  const closeSidebar = () => setSidebarOpen(false);

  const outletContext: DashboardOutletContext = {
    openNewInvoice: () => setNewInvoiceOpen(true),
  };

  return (
    <div className="dashboard">
      <div className="app">
        <Sidebar open={sidebarOpen} onNavigate={closeSidebar} />
        <div className="main">
          <Topbar onBurgerClick={() => setSidebarOpen(true)} onNewInvoice={() => setNewInvoiceOpen(true)} />
          <div className="content">
            <Outlet context={outletContext} />
          </div>
        </div>
      </div>
      <div className={`scrim${sidebarOpen ? ' show' : ''}`} onClick={closeSidebar}></div>
      <NewInvoiceModal
        open={newInvoiceOpen}
        onClose={() => setNewInvoiceOpen(false)}
        empresaId={empresa?.id ?? null}
        clientes={clientes}
        productos={productos}
        onEmitted={addFactura}
      />
    </div>
  );
}

export function DashboardLayout() {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;

  return (
    <EmpresaProvider>
      <DashboardDataProvider>
        <ToastProvider>
          <RowActionMenuProvider>
            <DashboardShell />
          </RowActionMenuProvider>
        </ToastProvider>
      </DashboardDataProvider>
    </EmpresaProvider>
  );
}
