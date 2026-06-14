import { Button } from '../../../shared/components/Button';
import { InvoiceMock } from './InvoiceMock';
import { StatBar } from './StatBar';

export function Hero() {
  return (
    <section className="hero grain-overlay">
      <div className="wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="badge reveal in"><span className="chk">✓</span> Proveedor Tecnológico habilitado por DIAN</div>
            <h1 className="reveal in">
              Factura electrónica.
              <br />
              <span className="accent">Sin el dolor.</span>
            </h1>
            <p className="hero-sub reveal in">
              Emite facturas válidas ante la DIAN en segundos, desde una interfaz limpia. Sin tecnicismos, sin sorpresas. Desde $49.000 al mes.
            </p>
            <div className="hero-ctas reveal in">
              <Button to="/login" variant="primary">Crear cuenta gratis →</Button>
              <Button href="#steps" variant="ghost-dark">Ver cómo funciona</Button>
            </div>
            <div className="hero-note reveal in"><b>14 días gratis.</b> Sin tarjeta de crédito.</div>
          </div>

          <InvoiceMock />
        </div>

        <StatBar />
      </div>
    </section>
  );
}
