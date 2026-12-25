import AOS from 'aos';
import 'aos/dist/aos.css';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const AOS_OPTIONS = {
  duration: 1000,
  once: true,
  easing: 'ease-out',
};

let initialized = false;
let revealObserver = null;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

/**
 * Single AOS entry point for the app. Initializes AOS once and registers a
 * fallback observer so elements already in view (or after a reload at a
 * scroll position) still reveal correctly. Returns a cleanup function.
 */
export const initAos = () => {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return () => {};
  }

  if (!initialized) {
    AOS.init(AOS_OPTIONS);
    initialized = true;
  } else {
    AOS.refresh();
  }

  if (typeof IntersectionObserver !== 'undefined') {
    revealObserver?.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    document.querySelectorAll('[data-aos]').forEach((el) => revealObserver.observe(el));
  }

  // Fonts/layout can settle a frame after the preloader exits; refresh once.
  const rafId = window.requestAnimationFrame(() => {
    AOS.refresh();
  });

  return () => {
    window.cancelAnimationFrame(rafId);
    revealObserver?.disconnect();
    revealObserver = null;
  };
};
