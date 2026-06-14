import { useEffect } from 'react';

/**
 * Adds the `.in` class to `.reveal` elements as they enter the viewport,
 * staggering siblings by 90ms — mirrors the design handoff reference scripts.
 */
export function useRevealOnScroll(deps: ReadonlyArray<unknown> = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            const parent = target.parentElement;
            const siblings = parent
              ? Array.from(parent.querySelectorAll(':scope > .reveal'))
              : [target];
            const idx = Math.max(0, siblings.indexOf(target));
            target.style.transitionDelay = `${idx * 90}ms`;
            target.classList.add('in');
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    const els = document.querySelectorAll('.reveal:not(.in)');
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
