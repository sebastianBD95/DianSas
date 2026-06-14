import { Button } from '../../../shared/components/Button';
import { Check } from '../../../shared/components/Icon/Check';
import { BillingToggle } from '../../../shared/components/BillingToggle';
import { plans, formatCOP } from '../../pricing/data/plans';
import { landingPlanFeatures } from '../data/landing.content';

interface PricingBlockProps {
  annual: boolean;
  onToggle: () => void;
}

export function PricingBlock({ annual, onToggle }: PricingBlockProps) {
  return (
    <section className="block pricing" id="pricing">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">Precios</span>
          <h2>Precios honestos. Más bajos que la competencia.</h2>
          <p>Sin costos de instalación ni letra pequeña. Cambia o cancela tu plan cuando quieras.</p>
        </div>

        <BillingToggle annual={annual} onToggle={onToggle} className="reveal" />

        <div className="price-grid">
          {plans.map((plan) => {
            const price = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div className={`plan${plan.featured ? ' featured' : ''} reveal`} key={plan.id}>
                {plan.featured && <span className="pop">★ Más popular</span>}
                <div className="pname">{plan.name}</div>
                <div className="pdesc">{plan.description}</div>
                <div className="pprice">
                  <span className="cur">$</span>
                  <span className="val">{formatCOP(price)}</span>
                  <span className="per">COP/mes</span>
                </div>
                <div className="pbill">{annual ? 'Equivalente mensual · facturado anual' : 'Facturación mensual'}</div>
                <Button to="/login" variant={plan.ctaVariant === 'primary' ? 'primary' : 'ghost-dark'}>
                  {plan.ctaLabel}
                </Button>
                <ul>
                  {landingPlanFeatures[plan.id].map((text) => (
                    <li key={text}><Check />{text}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
