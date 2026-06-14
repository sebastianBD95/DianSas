import { useOutletContext } from 'react-router-dom';
import { Download, Plus } from '../../../shared/components/Icon/icons';
import { useToast } from '../../../shared/components/Toast';
import { demoInvoices } from '../invoices/data/invoices.data';
import { openDemoInvoicePdf } from '../invoices/utils/pdf';
import type { DashboardOutletContext } from '../types/outlet.types';

export function TemplatePage() {
  const { openNewInvoice } = useOutletContext<DashboardOutletContext>();
  const { showToast } = useToast();
  const sample = demoInvoices[0];

  const handlePdf = () => {
    if (openDemoInvoicePdf(sample)) {
      showToast(`PDF de ${sample.id} listo`, 'Usa "Guardar como PDF" en la ventana');
    } else {
      showToast('Permite las ventanas emergentes', 'para descargar el PDF');
    }
  };

  return (
    <>
      <div className="tpl-head">
        <div className="l">
          <span className="eyebrow">Plantilla de factura</span>
          <h2>Así la recibe tu cliente</h2>
          <p>Vista previa del documento que se envía por correo, con CUFE y validez ante la DIAN.</p>
        </div>
        <div className="tpl-actions">
          <button className="btn-ghost" onClick={handlePdf}><Download />Descargar PDF</button>
          <button className="btn-new" onClick={openNewInvoice}><Plus /><span className="lbl">Nueva factura</span></button>
        </div>
      </div>
      <div className="tpl-stage">
        <div className="sheet">
          <div className="s-top">
            <div>
              <div className="s-logo">Emite<span className="dot"></span></div>
              <div className="s-emit">Café del Andén S.A.S<br />NIT 901.455.302-1 · Régimen común<br />Bogotá D.C., Colombia</div>
            </div>
            <div className="s-doc">
              <div className="l">Factura electrónica de venta</div>
              <div className="n">FE-1042</div>
              <div className="s-status"><span className="d"></span>Aceptada DIAN</div>
            </div>
          </div>
          <div className="s-meta">
            <div>
              <div className="k">Facturar a</div>
              <div className="v">Distribuidora Íntegra Ltda</div>
              <div className="v sm">NIT 900.221.880-4</div>
              <div className="v sm">contacto@integra.co</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="k">Fecha de emisión</div><div className="v">01 jun 2026</div>
              <div className="k" style={{ marginTop: '12px' }}>Vence</div><div className="v sm">15 jun 2026 · Transferencia</div>
            </div>
          </div>
          <table>
            <thead><tr><th>Descripción</th><th className="r">Cant.</th><th className="r">Valor</th></tr></thead>
            <tbody>
              <tr><td>Plan de hosting · mensual<div className="d">SRV-001</div></td><td className="r">1</td><td className="r">$210.000</td></tr>
              <tr><td>Diseño de identidad<div className="d">SRV-014</div></td><td className="r">1</td><td className="r">$640.000</td></tr>
            </tbody>
          </table>
          <div className="s-tot">
            <div className="box">
              <div className="tr"><span>Subtotal</span><span>$850.000</span></div>
              <div className="tr"><span>IVA (19%)</span><span>$161.500</span></div>
              <div className="tr grand"><span>Total</span><span>$1.011.500</span></div>
            </div>
          </div>
          <div className="s-cufe">CUFE 8f3a2c91d4e7b09f3a12cc45 · XML UBL 2.1 firmado digitalmente<br />Validado ante la DIAN · Resolución DIAN 18764 del 02 ene 2026</div>
          <div className="s-foot"><span>Generado con Emite · emite.co</span><span className="pill">Proveedor Tecnológico habilitado DIAN</span></div>
        </div>
      </div>
    </>
  );
}
