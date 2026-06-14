import { useCountUp } from '../hooks/useCountUp';

interface CounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export function Counter({ value, decimals = 0, prefix = '', suffix = '' }: CounterProps) {
  const { ref, formatted } = useCountUp<HTMLSpanElement>(value, decimals);

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix && <span className="suf">{suffix}</span>}
    </span>
  );
}
