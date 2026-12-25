import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { personalInfo } from '../data/portfolioData';
import { EASE_IN_OUT_SOFT, revealContainer, revealItem } from '../utils/motion';

const HOLD_MS = 900;
const EXIT_DURATION = 0.45;

const domain = `${personalInfo.firstName?.toLowerCase() || 'manoj'}.dev`;

const BOOT_LINES = [
  `> boot ${domain}`,
  '> load modules ... ok',
  '> hydrate experience ... ok',
  '> ready',
];

const BlinkingCursor = () => (
  <motion.span
    aria-hidden="true"
    className="inline-block w-[0.55ch] h-[1.05em] ml-1 align-[-0.15em] bg-brand"
    animate={{ opacity: [1, 1, 0, 0] }}
    transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: 'linear' }}
  />
);

const Preloader = ({ onFinish }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Reduced motion: skip the preloader animation entirely.
    if (prefersReducedMotion) {
      onFinish?.();
      return undefined;
    }

    const timer = setTimeout(() => setIsVisible(false), HOLD_MS);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion, onFinish]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence onExitComplete={() => onFinish?.()}>
      {isVisible && (
        <motion.div
          key="preloader"
          data-preloader=""
          role="status"
          aria-live="polite"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: EXIT_DURATION, ease: EASE_IN_OUT_SOFT }}
          className="fixed inset-0 w-full h-screen bg-navy z-[100000] flex items-center justify-center"
        >
          <motion.div
            variants={revealContainer(0.14, 0.05)}
            initial="hidden"
            animate="visible"
            className="font-mono text-[13px] sm:text-sm md:text-base leading-relaxed tracking-tight text-left px-6 select-none"
          >
            {BOOT_LINES.map((line, index) => {
              const isLast = index === BOOT_LINES.length - 1;
              return (
                <motion.p
                  key={line}
                  variants={revealItem}
                  className={isLast ? 'text-brand' : 'text-white/55'}
                >
                  {line}
                  {isLast && <BlinkingCursor />}
                </motion.p>
              );
            })}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
