import { SiteNav } from '../../shared/components/SiteNav';
import { SiteFooter } from '../../shared/components/SiteFooter';
import { FaqAccordion } from '../../shared/components/FaqAccordion';
import { useRevealOnScroll } from '../../shared/hooks/useRevealOnScroll';
import { useBilling } from '../pricing/hooks/useBilling';
import { Hero } from './components/Hero';
import { TrustLogos } from './components/TrustLogos';
import { FeatureGrid } from './components/FeatureGrid';
import { StepsHowItWorks } from './components/StepsHowItWorks';
import { PricingBlock } from './components/PricingBlock';
import { FinalCta } from './components/FinalCta';
import { landingFaqs } from './data/landing.content';
import './landing.css';

export function LandingPage() {
  const { annual, toggleBilling } = useBilling();
  useRevealOnScroll();

  return (
    <div className="landing">
      <SiteNav />

      <Hero />
      <TrustLogos />
      <FeatureGrid />
      <StepsHowItWorks />
      <PricingBlock annual={annual} onToggle={toggleBilling} />

      <section className="block faq" id="faq">
        <div className="wrap faq-grid">
          <div className="sec-head reveal">
            <span className="eyebrow">Preguntas frecuentes</span>
            <h2>Lo que todos preguntan</h2>
            <p>¿No encuentras tu respuesta? Escríbenos por WhatsApp y te contestamos en menos de 2 horas.</p>
          </div>
          <FaqAccordion items={landingFaqs} />
        </div>
      </section>

      <FinalCta />

      <SiteFooter />
    </div>
  );
}
