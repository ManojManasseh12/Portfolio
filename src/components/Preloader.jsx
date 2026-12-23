import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { personalInfo } from '../data/portfolioData';

const HOLD_MS = 550;
const EXIT_DURATION = 0.45;

const BlinkingCursor = () => (
  <motion.span
    aria-hidden="true"
    className="inline-block w-[0.55ch] h-[1.05em] ml-1 align-[-0.15em] bg-[#52dec5]"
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

  const domain = `${personalInfo.firstName?.toLowerCase() || 'manoj'}.dev`;

  return (
    <AnimatePresence onExitComplete={() => onFinish?.()}>
      {isVisible && (
        <motion.div
          key="preloader"
          role="status"
          aria-live="polite"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: EXIT_DURATION, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 w-full h-screen bg-[#0b1220] z-[100000] flex items-center justify-center"
        >
          <div className="font-mono text-sm md:text-base leading-relaxed tracking-tight text-left px-6 select-none">
            <p className="text-white/60">&gt; loading {domain}</p>
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.25, ease: 'easeOut' }}
              className="text-[#52dec5]"
            >
              &gt; ready
              <BlinkingCursor />
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
