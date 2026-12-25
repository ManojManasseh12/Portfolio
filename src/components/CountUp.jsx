import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const parseValue = (value) => {
  const match = String(value).match(/^(\d+(?:\.\d+)?)(.*)$/);
  return match ? { number: Number(match[1]), suffix: match[2] } : null;
};

/**
 * One-shot count-up for real numeric values only.
 * Renders the final value in the DOM (stable for SEO / screen readers) and
 * animates the visual number once when it first enters the viewport.
 * Reduced motion keeps the final value untouched.
 */
const CountUp = ({ value, duration = 1000, className = '' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const numberRef = useRef(null);

  useEffect(() => {
    const el = numberRef.current;
    const parsed = parseValue(value);
    if (!el || !parsed || prefersReducedMotion) return undefined;
    if (typeof IntersectionObserver === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return undefined;
    }

    let frameId = null;
    let started = false;
    const decimals = (String(parsed.number).split('.')[1] || '').length;
    const render = (number) => {
      const text = decimals ? number.toFixed(decimals) : String(Math.round(number));
      el.textContent = `${text}${parsed.suffix}`;
    };

    const animate = (startTime) => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      render(parsed.number * eased);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(() => animate(startTime));
      }
    };

    const start = () => {
      if (started) return;
      started = true;
      render(0);
      const startTime = performance.now();
      frameId = window.requestAnimationFrame(() => animate(startTime));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            start();
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      el.textContent = String(value);
    };
  }, [value, duration, prefersReducedMotion]);

  return (
    <span className={className}>
      <span ref={numberRef} aria-hidden="true">{value}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
};

export default CountUp;
