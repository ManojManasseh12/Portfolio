// Shared motion tokens (mirrored as CSS custom properties in src/index.css).
// Durations are in seconds for Framer Motion; CSS tokens use milliseconds.

export const EASE_OUT_EXPO = [0.23, 1, 0.32, 1];
export const EASE_IN_OUT_SOFT = [0.65, 0, 0.35, 1];

export const DURATION = {
  micro: 0.18,
  standard: 0.3,
  reveal: 0.7,
  cinematic: 1.1,
};

export const SPRING_SCROLL = {
  stiffness: 60,
  damping: 20,
  restDelta: 0.001,
};

// Framer Motion reveal primitives (staggered in-view / entrance reveals).
export const revealContainer = (stagger = 0.12, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: stagger, delayChildren },
  },
});

export const revealItem = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.standard, ease: EASE_OUT_EXPO },
  },
};
