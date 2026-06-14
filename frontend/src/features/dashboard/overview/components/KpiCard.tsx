import type { ComponentType, ReactNode } from 'react';
import { useKpiCounter } from '../hooks/useKpiCounter';

interface KpiCardProps {
  label: string;
  value: number;
  icon: ComponentType;
  variant?: 'g' | 'a';
  prefix?: string;
  suffix?: string;
  decimals?: number;
  sub: ReactNode;
}

export function KpiCard({ label, value, icon: Icon, variant, prefix = '', suffix = '', decimals = 0, sub }: KpiCardProps) {
  const animated = useKpiCounter(value);
  const formatted = decimals > 0
    ? animated.toFixed(decimals).replace('.', ',')
    : Math.round(animated).toLocaleString('es-CO');

  return (
    <div className={`kpi${variant ? ` ${variant}` : ''}`}>
      <div className="top">
        <span className="lbl">{label}</span>
        <span className="ic"><Icon /></span>
      </div>
      <div className="val">{prefix}{formatted}{suffix}</div>
      <div className="sub">{sub}</div>
    </div>
  );
}
