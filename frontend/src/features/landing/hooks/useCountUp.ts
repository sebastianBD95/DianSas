import { useEffect, useRef, useState } from 'react';

/**
 * Counts up from 0 to `value` once the element scrolls into view, mirroring
 * the reference's ~1.6s cubic ease-out. Respects prefers-reduced-motion.
 */
export function useCountUp<T extends HTMLElement>(value: number, decimals = 0) {
  const ref = useRef<T>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || started.current) return;
          started.current = true;

          const duration = 1600;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(value * eased);
            if (progress < 1) requestAnimationFrame(tick);
            else setDisplay(value);
          };
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const formatted = decimals > 0
    ? display.toFixed(decimals).replace('.', ',')
    : Math.round(display).toLocaleString('es-CO');

  return { ref, formatted };
}
