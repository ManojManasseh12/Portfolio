const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const getScrollBehavior = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(REDUCED_MOTION_QUERY).matches
    ? 'auto'
    : 'smooth';

export const scrollToSection = (selector) => {
  const target =
    typeof selector === 'string' ? document.querySelector(selector) : selector;

  if (target) {
    target.scrollIntoView({ behavior: getScrollBehavior() });
  }
};

export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: getScrollBehavior() });
};
