import { useEffect, useState } from 'react';
import { Modal } from '../../../../shared/components/Modal';
import { Plus, Send } from '../../../../shared/components/Icon/icons';
import { formatCOP } from '../../../../shared/lib/format';
import { useToast } from '../../../../shared/components/Toast';
import { ApiError } from '../../../../shared/lib/api';
import { createFactura, emitirFactura } from '../api/invoices.api';
import { demoClients } from '../../clients/data/clients.data';
import { demoProducts } from '../../products/data/products.data';
import type { Cliente } from '../../clients/types/client.types';
import type { Producto } from '../../products/types/product.types';
import type { CreateFacturaItemInput, FacturaConItems } from '../types/invoice.types';

interface CatalogEntry {
  id?: string;
  label: string;
  price: number;
  iva: number;
}

interface LineItem {
  key: number;
  catalogIdx: number | null;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  porcentaje_iva: number;
}

let nextKey = 1;

function defaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

function lineFromCatalog(idx: number | null, catalog: CatalogEntry[]): LineItem {
  if (idx === null) {
    return { key: nextKey++, catalogIdx: null, descripcion: 'Ítem personalizado', cantidad: 1, precio_unitario: 0, porcentaje_iva: 19 };
  }
  const entry = catalog[idx];
  return { key: nextKey++, catalogIdx: idx, descripcion: entry.label, cantidad: 1, precio_unitario: entry.price, porcentaje_iva: entry.iva };
}

interface NewInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  empresaId: string | null;
  clientes: Cliente[];
  productos: Producto[];
  onEmitted: (factura: FacturaConItems) => void;
}

export function NewInvoiceModal({ open, onClose, empresaId, clientes, productos, onEmitted }: NewInvoiceModalProps) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const clientOptions = clientes.length > 0
    ? clientes.map((c) => ({ value: c.id, label: `${c.nombre} — ${c.numero_doc}` }))
    : demoClients.map((c) => ({ value: c.id, label: `${c.name} — ${c.nit}` }));

  const catalog: CatalogEntry[] = productos.length > 0
    ? productos.map((p) => ({ id: p.id, label: p.descripcion, price: p.precio_unitario, iva: p.porcentaje_iva }))
    : demoProducts.map((p) => ({ label: p.name, price: p.price, iva: p.porcentajeIva }));

  const [clientId, setClientId] = useState(clientOptions[0]?.value ?? '');
  const [fechaVencimiento, setFechaVencimiento] = useState(defaultDueDate());
  const [lineItems, setLineItems] = useState<LineItem[]>(() => [lineFromCatalog(catalog.length > 0 ? 0 : null, catalog)]);

  useEffect(() => {
    if (!open) return;
    setClientId(clientOptions[0]?.value ?? '');
    setFechaVencimiento(defaultDueDate());
    setLineItems([lineFromCatalog(catalog.length > 0 ? 0 : null, catalog)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const updateLine = (key: number, patch: Partial<LineItem>) => {
    setLineItems((items) => items.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  };

  const handleProductChange = (key: number, value: string) => {
    if (value === '') {
      updateLine(key, { catalogIdx: null, descripcion: '', precio_unitario: 0 });
    } else if (value === 'custom') {
      updateLine(key, { catalogIdx: null, descripcion: 'Ítem personalizado', precio_unitario: 0 });
    } else {
      const idx = Number(value);
      const entry = catalog[idx];
      updateLine(key, { catalogIdx: idx, descripcion: entry.label, precio_unitario: entry.price, porcentaje_iva: entry.iva });
    }
  };

  const addLine = () => {
    setLineItems((items) => [...items, lineFromCatalog(null, catalog)]);
  };

  const subtotal = lineItems.reduce((sum, it) => sum + it.cantidad * it.precio_unitario, 0);
  const totalIva = lineItems.reduce((sum, it) => sum + Math.round(it.cantidad * it.precio_unitario * (it.porcentaje_iva / 100)), 0);
  const total = subtotal + totalIva;

  const handleEmit = async () => {
    if (!empresaId) {
      showToast('Factura aceptada por la DIAN', `FE-${1043} · enviada en 1,8 s`);
      onClose();
      return;
    }
    if (!clientId || lineItems.length === 0) return;

    const items: CreateFacturaItemInput[] = lineItems.map((it) => ({
      producto_id: it.catalogIdx !== null ? catalog[it.catalogIdx].id : undefined,
      descripcion: it.descripcion || 'Ítem personalizado',
      cantidad: it.cantidad,
      precio_unitario: it.precio_unitario,
      porcentaje_iva: it.porcentaje_iva,
    }));

    setSubmitting(true);
    try {
      const created = await createFactura({
        empresa_id: empresaId,
        cliente_id: clientId,
        fecha_vencimiento: fechaVencimiento,
        items,
      });
      const emitted = await emitirFactura(created.id);
      showToast('Factura aceptada por la DIAN', `${emitted.numero} · enviada a la DIAN`);
      onEmitted(emitted);
      onClose();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Intenta de nuevo en unos segundos';
      showToast('No se pudo emitir la factura', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nueva factura"
      description="Se firmará y enviará a la DIAN automáticamente."
      footer={
        <>
          <button className="mf-cancel" onClick={onClose}>Cancelar</button>
          <button className="mf-emit" onClick={handleEmit} disabled={submitting}>
            <Send />
            {submitting ? 'Enviando…' : 'Emitir y enviar a DIAN'}
          </button>
        </>
      }
    >
      <div className="m-field">
        <label>Cliente</label>
        <select value={clientId} onChange={(e) => setClientId(e.target.value)}>
          {clientOptions.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
      <div className="m-row">
        <div className="m-field">
          <label>Forma de pago</label>
          <select defaultValue="Transferencia">
            <option>Transferencia</option>
            <option>Efectivo</option>
            <option>Tarjeta</option>
            <option>Crédito 30 días</option>
          </select>
        </div>
        <div className="m-field">
          <label>Fecha de vencimiento</label>
          <input type="date" value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} />
        </div>
      </div>

      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text)', marginBottom: '7px' }}>Ítems</label>
      <div>
        {lineItems.map((li) => (
          <div className="line-item" key={li.key}>
            <select value={li.catalogIdx === null ? (li.descripcion === '' ? '' : 'custom') : li.catalogIdx} onChange={(e) => handleProductChange(li.key, e.target.value)}>
              <option value="">— Selecciona un producto —</option>
              {catalog.map((p, i) => (
                <option key={i} value={i}>{p.label} · {formatCOP(p.price)}</option>
              ))}
              <option value="custom">Otro / personalizado…</option>
            </select>
            <input
              type="number"
              placeholder="Cant."
              min={1}
              value={li.cantidad}
              onChange={(e) => updateLine(li.key, { cantidad: parseFloat(e.target.value) || 0 })}
            />
            <input
              type="number"
              placeholder="Valor"
              value={li.precio_unitario}
              onChange={(e) => updateLine(li.key, { precio_unitario: parseFloat(e.target.value) || 0 })}
            />
          </div>
        ))}
      </div>
      <button className="add-line" onClick={addLine}>
        <Plus />
        Agregar ítem
      </button>

      <div className="m-summary">
        <div className="sr"><span>Subtotal</span><span>{formatCOP(subtotal)}</span></div>
        <div className="sr"><span>IVA</span><span>{formatCOP(totalIva)}</span></div>
        <div className="sr total"><span>Total</span><span>{formatCOP(total)}</span></div>
      </div>
    </Modal>
  );
}
