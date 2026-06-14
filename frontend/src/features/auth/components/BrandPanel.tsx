import { Link } from 'react-router-dom';

export function BrandPanel() {
  return (
    <div className="brand-panel grain-overlay">
      <div className="bp-content">
        <Link to="/" className="logo">Emite<span className="dot"></span></Link>
      </div>
      <div className="bp-center">
        <span className="bp-eyebrow">Panel de facturación</span>
        <h1>
          Tu DIAN,
          <br />
          <span className="accent">resuelta.</span>
        </h1>
        <p>Entra a tu panel para emitir, consultar y administrar tus facturas electrónicas. Todo en un solo lugar.</p>
        <div className="bp-card">
          <div className="row1">
            <span className="ttl">Factura FE-1042</span>
            <span className="bp-status"><span className="led"></span>Aceptada DIAN</span>
          </div>
          <div className="amt">$1.011.500</div>
          <div className="cufe">CUFE 8f3a2c91d4e7…b09f · XML UBL 2.1 firmado</div>
        </div>
      </div>
      <div className="bp-foot">
        <span>Habilitado DIAN</span><span className="dotsep"></span>
        <span>99.7% uptime</span><span className="dotsep"></span>
        <span>Hecho en Colombia</span>
      </div>
    </div>
  );
}
