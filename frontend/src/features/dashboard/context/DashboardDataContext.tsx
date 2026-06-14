import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useEmpresa } from './EmpresaContext';
import { listClientes } from '../clients/api/clients.api';
import { listProductos } from '../products/api/products.api';
import { listFacturas } from '../invoices/api/invoices.api';
import type { Cliente } from '../clients/types/client.types';
import type { Producto } from '../products/types/product.types';
import type { Factura, FacturaConItems } from '../invoices/types/invoice.types';

interface DashboardDataContextValue {
  clientes: Cliente[];
  productos: Producto[];
  facturas: Factura[];
  loadingData: boolean;
  addCliente: (cliente: Cliente) => void;
  addProducto: (producto: Producto) => void;
  addFactura: (factura: FacturaConItems) => void;
}

const DashboardDataContext = createContext<DashboardDataContextValue | null>(null);

/**
 * Loads the tenant's clientes/productos/facturas once an empresa is known.
 * Centralized here because the "Nueva factura" modal lives at the layout
 * level and needs clientes+productos regardless of which view is active.
 */
export function DashboardDataProvider({ children }: { children: ReactNode }) {
  const { empresa } = useEmpresa();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!empresa) return;
    let active = true;
    setLoadingData(true);
    Promise.all([listClientes(empresa.id), listProductos(empresa.id), listFacturas(empresa.id)])
      .then(([c, p, f]) => {
        if (!active) return;
        setClientes(c);
        setProductos(p);
        setFacturas(f);
      })
      .catch(() => {
        // Keep empty lists — pages fall back to demo data.
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [empresa]);

  const addCliente = useCallback((cliente: Cliente) => {
    setClientes((prev) => [...prev, cliente].sort((a, b) => a.nombre.localeCompare(b.nombre)));
  }, []);

  const addProducto = useCallback((producto: Producto) => {
    setProductos((prev) => [producto, ...prev]);
  }, []);

  const addFactura = useCallback((factura: FacturaConItems) => {
    setFacturas((prev) => [factura, ...prev]);
  }, []);

  return (
    <DashboardDataContext.Provider value={{ clientes, productos, facturas, loadingData, addCliente, addProducto, addFactura }}>
      {children}
    </DashboardDataContext.Provider>
  );
}

export function useDashboardData(): DashboardDataContextValue {
  const ctx = useContext(DashboardDataContext);
  if (!ctx) throw new Error('useDashboardData must be used within a DashboardDataProvider');
  return ctx;
}
