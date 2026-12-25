import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

/**
 * Soft teal glow that follows the pointer inside the nearest `.group` card.
 * Pointer coordinates and the card rect are read once per animation frame and
 * written to CSS custom properties, so pointer movement never re-renders.
 */
const Spotlight = () => {
  const overlayRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const overlay = overlayRef.current;
    const card = overlay?.closest('.group') ?? overlay?.parentElement;
    if (!overlay || !card || typeof window.matchMedia !== 'function') return undefined;

    const finePointerQuery = window.matchMedia(FINE_POINTER_QUERY);
    let frameId = null;
    let pendingClientX = 0;
    let pendingClientY = 0;

    const applyPosition = () => {
      frameId = null;
      const rect = card.getBoundingClientRect();
      overlay.style.setProperty('--spotlight-x', `${pendingClientX - rect.left}px`);
      overlay.style.setProperty('--spotlight-y', `${pendingClientY - rect.top}px`);
    };

    const handlePointerMove = (event) => {
      pendingClientX = event.clientX;
      pendingClientY = event.clientY;
      if (frameId === null) {
        frameId = window.requestAnimationFrame(applyPosition);
      }
    };

    const cancelPendingFrame = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const handlePointerLeave = () => {
      cancelPendingFrame();
    };

    const enable = () => {
      card.addEventListener('pointermove', handlePointerMove, { passive: true });
      card.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    };

    const disable = () => {
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', handlePointerLeave);
      cancelPendingFrame();
      overlay.style.removeProperty('--spotlight-x');
      overlay.style.removeProperty('--spotlight-y');
    };

    const handleCapabilityChange = () => {
      if (finePointerQuery.matches) {
        enable();
      } else {
        disable();
      }
    };

    handleCapabilityChange();
    finePointerQuery.addEventListener?.('change', handleCapabilityChange);

    return () => {
      finePointerQuery.removeEventListener?.('change', handleCapabilityChange);
      disable();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <span
      ref={overlayRef}
      aria-hidden="true"
      className="spotlight pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
    />
  );
};

export default Spotlight;
