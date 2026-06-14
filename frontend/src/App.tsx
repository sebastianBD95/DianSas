import { Routes, Route } from 'react-router-dom';
import { LandingPage } from './features/landing/landing.page';
import { PricingPage } from './features/pricing/pricing.page';
import { LoginPage } from './features/auth/login.page';
import { DashboardLayout } from './features/dashboard/dashboard.layout';
import { OverviewPage } from './features/dashboard/overview/overview.page';
import { InvoicesPage } from './features/dashboard/invoices/invoices.page';
import { ClientsPage } from './features/dashboard/clients/clients.page';
import { ProductsPage } from './features/dashboard/products/products.page';
import { TemplatePage } from './features/dashboard/template/template.page';
import { ReportesPage, ApiPage, AjustesPage } from './features/dashboard/components/placeholder.pages';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/precios" element={<PricingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="facturas" element={<InvoicesPage />} />
        <Route path="clientes" element={<ClientsPage />} />
        <Route path="productos" element={<ProductsPage />} />
        <Route path="plantilla" element={<TemplatePage />} />
        <Route path="reportes" element={<ReportesPage />} />
        <Route path="api" element={<ApiPage />} />
        <Route path="ajustes" element={<AjustesPage />} />
      </Route>
    </Routes>
  );
}

export default App;
