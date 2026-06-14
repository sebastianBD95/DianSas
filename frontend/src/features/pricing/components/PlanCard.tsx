import { Button } from '../../../shared/components/Button';
import { Check } from '../../../shared/components/Icon/Check';
import { formatCOP } from '../data/plans';
import type { Plan } from '../types/pricing.types';

interface PlanCardProps {
  plan: Plan;
  annual: boolean;
  className?: string;
}

export function PlanCard({ plan, annual, className = '' }: PlanCardProps) {
  const price = annual ? plan.annualPrice : plan.monthlyPrice;

  return (
    <div className={`plan${plan.featured ? ' featured' : ''} ${className}`.trim()}>
      {plan.featured && <span className="pop">★ Más popular</span>}
      <div className="pname">{plan.name}</div>
      <div className="pdesc">{plan.description}</div>
      <div className="pprice">
        <span className="cur">$</span>
        <span className="val">{formatCOP(price)}</span>
        <span className="per">/mes</span>
      </div>
      <div className="pbill">{annual ? 'COP · Facturado anual (−20%)' : 'COP · Facturación mensual'}</div>
      <Button to="/login" variant={plan.ctaVariant === 'primary' ? 'primary' : 'ghost'}>
        {plan.ctaLabel}
      </Button>
      <div className="feat-label">{plan.featuresLabel}</div>
      <ul>
        {plan.features.map((f) => (
          <li key={f.text} className={f.muted ? 'muted' : ''}>
            <Check />
            {f.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
