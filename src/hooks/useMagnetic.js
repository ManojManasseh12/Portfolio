import { useEffect } from 'react';
import usePrefersReducedMotion from './usePrefersReducedMotion';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Subtle magnetic pull for a limited set of primary CTAs.
 * - Fine pointer + hover only, disabled under reduced motion.
 * - Writes the CSS `translate` property directly via rAF (no React renders).
 */
const useMagnetic = (ref, { strength = 0.2, max = 7 } = {}) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    let frameId = null;
    let offsetX = 0;
    let offsetY = 0;

    const apply = () => {
      frameId = null;
      el.style.translate = `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`;
    };

    const schedule = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(apply);
    };

    const handlePointerMove = (event) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relativeX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relativeY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      offsetX = clamp(relativeX * (rect.width / 2) * strength, -max, max);
      offsetY = clamp(relativeY * (rect.height / 2) * strength, -max, max);
      schedule();
    };

    const handlePointerLeave = () => {
      offsetX = 0;
      offsetY = 0;
      schedule();
    };

    el.addEventListener('pointermove', handlePointerMove, { passive: true });
    el.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handlePointerLeave);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      el.style.removeProperty('translate');
    };
  }, [ref, prefersReducedMotion, strength, max]);
};

export default useMagnetic;
