import { FeatureCard } from './FeatureCard';
import { features } from '../data/landing.content';

export function FeatureGrid() {
  return (
    <section className="block features" id="features">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">Características</span>
          <h2>Todo lo que necesitas para facturar. Nada que no.</h2>
          <p>Construido para negocios colombianos reales — desde el restaurante de la esquina hasta el equipo de desarrollo que necesita una API confiable.</p>
        </div>
        <div className="feat-grid">
          {features.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
