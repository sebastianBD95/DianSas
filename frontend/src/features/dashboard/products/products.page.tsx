import { useMemo, useState } from 'react';
import { useEmpresa } from '../context/EmpresaContext';
import { useDashboardData } from '../context/DashboardDataContext';
import { ProductCard } from './components/ProductCard';
import { NewProductModal } from './components/NewProductModal';
import { demoProducts } from './data/products.data';
import { initials } from '../../../shared/lib/format';
import { Download, Plus } from '../../../shared/components/Icon/icons';
import type { ProductCardData } from './types/product.types';

export function ProductsPage() {
  const { empresa } = useEmpresa();
  const { productos } = useDashboardData();
  const [demoList, setDemoList] = useState<ProductCardData[]>(demoProducts);
  const [modalOpen, setModalOpen] = useState(false);

  const cards: ProductCardData[] = useMemo(() => {
    if (!empresa) return demoList;
    return productos.map((p) => ({
      id: p.id,
      name: p.descripcion,
      initials: initials(p.descripcion),
      code: p.codigo,
      price: p.precio_unitario,
      taxLabel: p.porcentaje_iva === 0 ? 'Exento (0%)' : `IVA ${p.porcentaje_iva}%`,
      porcentajeIva: p.porcentaje_iva,
    }));
  }, [empresa, productos, demoList]);

  return (
    <>
      <div className="toolbar">
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: 'var(--ink)' }}>
            Productos y servicios
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            <span>{cards.length}</span> ítems en tu catálogo
          </div>
        </div>
        <div className="spacer"></div>
        <button className="btn-ghost"><Download />Exportar</button>
        <button className="btn-new" onClick={() => setModalOpen(true)}>
          <Plus />
          <span className="lbl">Nuevo producto</span>
        </button>
      </div>
      <div className="prod-grid">
        {cards.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      <NewProductModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        empresaId={empresa?.id ?? null}
        productCount={cards.length}
        onCreated={(product) => setDemoList((prev) => [product, ...prev])}
      />
    </>
  );
}
