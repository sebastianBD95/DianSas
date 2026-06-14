import { SiteNav } from '../../shared/components/SiteNav';
import { SiteFooter } from '../../shared/components/SiteFooter';
import { BillingToggle } from '../../shared/components/BillingToggle';
import { FaqAccordion } from '../../shared/components/FaqAccordion';
import { Button } from '../../shared/components/Button';
import { useRevealOnScroll } from '../../shared/hooks/useRevealOnScroll';
import { useBilling } from './hooks/useBilling';
import { PlanCard } from './components/PlanCard';
import { CompareTable } from './components/CompareTable';
import { plans, pricingFaqs } from './data/plans';
import './pricing.css';

export function PricingPage() {
  const { annual, toggleBilling } = useBilling();
  useRevealOnScroll();

  return (
    <>
      <SiteNav active="precios" />

      <section className="phero grain-overlay">
        <div className="wrap phero-inner">
          <span className="eyebrow reveal in">Precios</span>
          <h1 className="reveal in">
            Precios honestos.
            <br />
            <span className="accent">Sin letra pequeña.</span>
          </h1>
          <p className="reveal in">
            Elige el plan que crece contigo. Sin costos de instalación, sin permanencia y sin sorpresas al final del mes.
          </p>
          <BillingToggle annual={annual} onToggle={toggleBilling} className="reveal in" />
        </div>
      </section>

      <section className="plans-sec">
        <div className="wrap">
          <div className="price-grid">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} annual={annual} className="reveal" />
            ))}
          </div>
        </div>
      </section>

      <section className="compare">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="eyebrow">Comparación</span>
            <h2>Todos los detalles, lado a lado</h2>
            <p>Cada plan incluye facturación electrónica habilitada por la DIAN. Lo que cambia es el volumen, los equipos y el soporte.</p>
          </div>
          <CompareTable annual={annual} />
        </div>
      </section>

      <section className="faq">
        <div className="wrap faq-grid">
          <div className="sec-head reveal">
            <span className="eyebrow">Sobre los precios</span>
            <h2>Preguntas de facturación</h2>
            <p>¿Otra duda? Escríbenos por WhatsApp y respondemos en menos de 2 horas.</p>
          </div>
          <FaqAccordion items={pricingFaqs} />
        </div>
      </section>

      <section className="final grain-overlay grain-overlay--strong">
        <div className="wrap final-inner">
          <h2 className="reveal">
            Empieza gratis.
            <br />
            Decide <span className="accent">cuando estés listo.</span>
          </h2>
          <p className="reveal">14 días con todas las funciones del plan Pro. Sin tarjeta de crédito.</p>
          <Button to="/login" variant="primary" className="reveal">Crear cuenta gratis</Button>
          <div className="final-note reveal">Sin tarjeta de crédito · Cancela cuando quieras</div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
