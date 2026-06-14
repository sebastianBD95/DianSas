import { Button } from '../../../shared/components/Button';

export function FinalCta() {
  return (
    <section className="block final grain-overlay grain-overlay--strong">
      <div className="wrap final-inner">
        <h2 className="reveal">
          Tu próxima factura
          <br />
          puede salir en <span className="accent">segundos.</span>
        </h2>
        <p className="reveal">Únete a las 340 empresas colombianas que ya facturan sin complicaciones.</p>
        <Button to="/login" variant="primary" className="reveal">Empezar ahora — gratis por 14 días</Button>
        <div className="final-note reveal">Sin tarjeta de crédito · Cancela cuando quieras</div>
      </div>
    </section>
  );
}
