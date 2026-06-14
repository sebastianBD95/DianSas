import { Check } from '../../../shared/components/Icon/Check';

/** Static, decorative sample invoice card with a 3D tilt — not live data. */
export function InvoiceMock() {
  return (
    <div className="hero-mock reveal" aria-hidden="true">
      <div className="mock">
        <div className="mock-bar">
          <span className="d"></span><span className="d"></span><span className="d"></span>
          <span className="url">app.emite.co/facturas/FE-1042</span>
        </div>
        <div className="mock-body">
          <div className="mock-top">
            <div>
              <div className="ttl">Factura FE-1042</div>
              <div className="mono" style={{ color: '#A39A85', marginTop: 4 }}>Emitida · 28 may 2026</div>
            </div>
            <span className="mock-status"><span className="led"></span>Aceptada DIAN</span>
          </div>
          <div className="mock-meta">
            <div><div className="k">Cliente</div><div className="v">Café del Andén S.A.S</div></div>
            <div><div className="k">NIT</div><div className="v">901.455.302-1</div></div>
            <div><div className="k">Forma de pago</div><div className="v">Transferencia</div></div>
            <div><div className="k">Vence</div><div className="v">12 jun 2026</div></div>
          </div>
          <div className="mock-lines">
            <div className="mock-row"><span className="desc">Plan de hosting · mensual</span><span>$210.000</span></div>
            <div className="mock-row"><span className="desc">Diseño de identidad</span><span>$640.000</span></div>
            <div className="mock-row"><span className="desc">IVA (19%)</span><span>$161.500</span></div>
          </div>
          <div className="mock-total">
            <span className="lbl">Total</span>
            <span className="amt">$1.011.500</span>
          </div>
          <div className="cufe">CUFE 8f3a2c91d4e7…b09f · XML UBL 2.1 firmado · entregado a contacto@cafedelanden.co</div>
        </div>
      </div>
      <div className="mock-float">
        <span className="ic">
          <Check />
        </span>
        <span className="txt"><small>ENVIADA A DIAN</small><b>en 1,8 segundos</b></span>
      </div>
    </div>
  );
}
