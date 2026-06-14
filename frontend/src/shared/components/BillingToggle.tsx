import './BillingToggle.css';

interface BillingToggleProps {
  annual: boolean;
  onToggle: () => void;
  className?: string;
}

export function BillingToggle({ annual, onToggle, className = '' }: BillingToggleProps) {
  return (
    <div className={`toggle-wrap ${className}`.trim()}>
      <span className={!annual ? 'active' : ''}>Mensual</span>
      <button className={`toggle${annual ? ' annual' : ''}`} aria-label="Cambiar facturación" onClick={onToggle}>
        <span className="knob"></span>
      </button>
      <span className={annual ? 'active' : ''}>
        Anual <span className="save-tag">−20%</span>
      </span>
    </div>
  );
}
