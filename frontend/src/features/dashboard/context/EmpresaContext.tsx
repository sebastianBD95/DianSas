import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { listEmpresas } from '../api/empresas.api';
import type { Empresa } from '../types/empresa.types';

interface EmpresaContextValue {
  empresa: Empresa | null;
  loading: boolean;
}

const EmpresaContext = createContext<EmpresaContextValue>({ empresa: null, loading: true });

/**
 * Resolves the tenant's active empresa (first one returned by the API).
 * A freshly registered tenant has no empresa yet — pages fall back to
 * the design's demo data in that case rather than showing an empty state.
 */
export function EmpresaProvider({ children }: { children: ReactNode }) {
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listEmpresas()
      .then((list) => {
        if (active) setEmpresa(list[0] ?? null);
      })
      .catch(() => {
        // No empresa configured yet — keep null and let pages use demo data.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <EmpresaContext.Provider value={{ empresa, loading }}>{children}</EmpresaContext.Provider>;
}

export function useEmpresa(): EmpresaContextValue {
  return useContext(EmpresaContext);
}
