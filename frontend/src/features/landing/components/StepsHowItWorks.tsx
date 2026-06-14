import { steps } from '../data/landing.content';

export function StepsHowItWorks() {
  return (
    <section className="block steps" id="steps">
      <div className="wrap">
        <div className="sec-head center reveal">
          <span className="eyebrow">Cómo funciona</span>
          <h2>De cero a facturando en menos de 10 minutos</h2>
        </div>
        <div className="step-grid">
          {steps.map((step) => (
            <div className="step reveal" key={step.number}>
              <div className="step-num">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <span className="time">{step.time}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
