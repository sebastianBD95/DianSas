import { useEffect, useState } from 'react';
import { Modal } from '../../../../shared/components/Modal';
import { Check } from '../../../../shared/components/Icon/Check';
import { useToast } from '../../../../shared/components/Toast';
import { ApiError } from '../../../../shared/lib/api';
import { formatCOP, initials } from '../../../../shared/lib/format';
import { useDashboardData } from '../../context/DashboardDataContext';
import { createProducto } from '../api/products.api';
import type { ProductCardData } from '../types/product.types';

const TAX_OPTIONS = ['IVA 19%', 'IVA 5%', 'Exento (0%)'] as const;
const TAX_RATE: Record<string, number> = { 'IVA 19%': 0.19, 'IVA 5%': 0.05, 'Exento (0%)': 0 };

interface NewProductModalProps {
  open: boolean;
  onClose: () => void;
  empresaId: string | null;
  productCount: number;
  onCreated?: (product: ProductCardData) => void;
}

export function NewProductModal({ open, onClose, empresaId, productCount, onCreated }: NewProductModalProps) {
  const { showToast } = useToast();
  const { addProducto } = useDashboardData();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState<'Servicio' | 'Producto'>('Servicio');
  const [price, setPrice] = useState('');
  const [tax, setTax] = useState<string>(TAX_OPTIONS[0]);
  const [errors, setErrors] = useState({ name: false, price: false });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName('');
    setCode('');
    setType('Servicio');
    setPrice('');
    setTax(TAX_OPTIONS[0]);
    setErrors({ name: false, price: false });
  }, [open]);

  if (!open) return null;

  const priceNum = parseFloat(price) || 0;
  const rate = TAX_RATE[tax];
  const taxAmount = Math.round(priceNum * rate);
  const taxLabel = tax === 'Exento (0%)' ? 'IVA (0%)' : `IVA (${Math.round(rate * 100)}%)`;

  const handleSave = async () => {
    const nameErr = !name.trim();
    const priceErr = !(priceNum > 0);
    setErrors({ name: nameErr, price: priceErr });
    if (nameErr || priceErr) return;

    const trimmedName = name.trim();
    const finalCode = code.trim() || `${type === 'Producto' ? 'PRD-' : 'SRV-'}${String(productCount + 1).padStart(3, '0')}`;
    const porcentajeIva = Math.round(rate * 100);

    if (empresaId) {
      setSubmitting(true);
      try {
        const created = await createProducto({
          empresa_id: empresaId,
          codigo: finalCode,
          descripcion: trimmedName,
          unidad_medida: type === 'Producto' ? 'unidad' : undefined,
          precio_unitario: priceNum,
          porcentaje_iva: porcentajeIva,
        });
        addProducto(created);
        showToast('Producto agregado al catálogo', trimmedName);
        onClose();
      } catch (err) {
        showToast('No se pudo guardar el producto', err instanceof ApiError ? err.message : 'Intenta de nuevo');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    onCreated?.({
      id: `local-${Date.now()}`,
      name: trimmedName,
      initials: initials(trimmedName),
      code: finalCode,
      price: priceNum,
      taxLabel: tax === 'Exento (0%)' ? 'IVA 0%' : tax,
      porcentajeIva,
      isNew: true,
    });
    showToast('Producto agregado al catálogo', trimmedName);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nuevo producto"
      description="Agrégalo a tu catálogo para facturar más rápido."
      footer={
        <>
          <button className="mf-cancel" onClick={onClose}>Cancelar</button>
          <button className="mf-emit" onClick={handleSave} disabled={submitting}>
            <Check />
            {submitting ? 'Guardando…' : 'Guardar producto'}
          </button>
        </>
      }
    >
      <div className={`m-field${errors.name ? ' invalid' : ''}`}>
        <label>Nombre del producto o servicio</label>
        <input
          type="text"
          className={errors.name ? 'err' : ''}
          placeholder="Ej. Consultoría por hora"
          value={name}
          onChange={(e) => { setName(e.target.value); setErrors((er) => ({ ...er, name: false })); }}
        />
        <div className="field-err">Ingresa un nombre.</div>
      </div>
      <div className="m-row">
        <div className="m-field">
          <label>Código interno</label>
          <input type="text" placeholder="SRV-001" value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
        <div className="m-field">
          <label>Tipo</label>
          <select value={type} onChange={(e) => setType(e.target.value as 'Servicio' | 'Producto')}>
            <option>Servicio</option>
            <option>Producto</option>
          </select>
        </div>
      </div>
      <div className="m-row">
        <div className={`m-field${errors.price ? ' invalid' : ''}`}>
          <label>Valor unitario (COP)</label>
          <input
            type="number"
            className={errors.price ? 'err' : ''}
            placeholder="0"
            min={0}
            value={price}
            onChange={(e) => { setPrice(e.target.value); setErrors((er) => ({ ...er, price: false })); }}
          />
          <div className="field-err">Ingresa un valor mayor a 0.</div>
        </div>
        <div className="m-field">
          <label>IVA</label>
          <select value={tax} onChange={(e) => setTax(e.target.value)}>
            {TAX_OPTIONS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div className="m-summary">
        <div className="sr"><span>Valor</span><span>{formatCOP(priceNum)}</span></div>
        <div className="sr"><span>{taxLabel}</span><span>{formatCOP(taxAmount)}</span></div>
        <div className="sr total"><span>Precio con IVA</span><span>{formatCOP(priceNum + taxAmount)}</span></div>
      </div>
    </Modal>
  );
}
