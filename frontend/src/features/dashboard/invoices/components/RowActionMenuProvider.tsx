import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Copy, Eye, FileDown, Send } from '../../../../shared/components/Icon/icons';
import { useToast } from '../../../../shared/components/Toast';
import { downloadFacturaPdf } from '../api/invoices.api';
import { cufeFor, openDemoInvoicePdf } from '../utils/pdf';
import type { InvoiceRow } from '../types/invoice.types';

interface MenuState {
  row: InvoiceRow;
  anchorRect: DOMRect;
}

interface RowActionMenuContextValue {
  openMenu: (row: InvoiceRow, anchor: HTMLElement) => void;
}

const RowActionMenuContext = createContext<RowActionMenuContextValue | null>(null);

export function useRowActionMenu(): RowActionMenuContextValue {
  const ctx = useContext(RowActionMenuContext);
  if (!ctx) throw new Error('useRowActionMenu must be used within a RowActionMenuProvider');
  return ctx;
}

export function RowActionMenuProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  useLayoutEffect(() => {
    if (!menu || !menuRef.current) return;
    const mw = menuRef.current.offsetWidth;
    const mh = menuRef.current.offsetHeight;
    let left = menu.anchorRect.right - mw;
    let top = menu.anchorRect.bottom + 6;
    if (top + mh > window.innerHeight - 10) top = menu.anchorRect.top - mh - 6;
    setPos({ left: Math.max(10, left), top });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', close, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', close, true);
    };
  }, [menu]);

  const openMenu = (row: InvoiceRow, anchor: HTMLElement) => {
    setMenu({ row, anchorRect: anchor.getBoundingClientRect() });
  };

  const downloadPdf = async (row: InvoiceRow) => {
    if (row.source === 'real' && row.pdfPath) {
      try {
        await downloadFacturaPdf(row.facturaId, row.id);
        return;
      } catch {
        showToast('No se pudo descargar el PDF', row.id);
        return;
      }
    }
    if (openDemoInvoicePdf(row)) {
      showToast(`PDF de ${row.id} listo`, 'Usa "Guardar como PDF" en la ventana');
    } else {
      showToast('Permite las ventanas emergentes', 'para descargar el PDF');
    }
  };

  const copyCufe = (row: InvoiceRow) => {
    const cufe = 'CUFE' + (row.cufe ?? cufeFor(row.id)).replace(/\s/g, '');
    navigator.clipboard?.writeText(cufe);
    showToast('CUFE copiado', row.id);
  };

  return (
    <RowActionMenuContext.Provider value={{ openMenu }}>
      {children}
      {menu && (
        <div className="act-menu show" ref={menuRef} style={{ left: pos.left, top: pos.top }}>
          <div className="mhead">{menu.row.id} · {menu.row.client}</div>
          <button className="primary" onClick={() => { downloadPdf(menu.row); setMenu(null); }}>
            <FileDown />Descargar PDF
          </button>
          <button onClick={() => { downloadPdf(menu.row); setMenu(null); }}>
            <Eye />Ver detalle
          </button>
          <button onClick={() => { showToast('Factura reenviada al cliente', `${menu.row.id} · ${menu.row.client}`); setMenu(null); }}>
            <Send />Reenviar al cliente
          </button>
          <div className="sep"></div>
          <button onClick={() => { copyCufe(menu.row); setMenu(null); }}>
            <Copy />Copiar CUFE
          </button>
        </div>
      )}
    </RowActionMenuContext.Provider>
  );
}
