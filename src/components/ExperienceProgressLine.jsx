import { motion, useScroll, useSpring } from 'framer-motion';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

/**
 * Decorative teal progress line for the Experience card grid.
 *
 * - lg and wider: horizontal track above the grid (fills left → right)
 * - below lg: vertical track left of the grid (fills top → bottom)
 *
 * Uses scaleX/scaleY on the fill so only transforms animate. With reduced
 * motion the line renders full and static.
 */
const ExperienceProgressLine = ({ targetRef }) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 85%', 'end 90%'],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 20,
    restDelta: 0.001,
  });

  const horizontalStyle = { scaleX: prefersReducedMotion ? 1 : progress };
  const verticalStyle = { scaleY: prefersReducedMotion ? 1 : progress };

  return (
    <>
      {/* lg and wider: horizontal line above the card grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-0 right-0 mb-8 hidden h-[2px] rounded-full bg-white/10 lg:block"
      >
        <motion.div
          style={horizontalStyle}
          className="h-full w-full origin-left rounded-full bg-[#52dec5] shadow-[0_0_12px_rgba(82,222,197,0.55)]"
        />
      </div>

      {/* below lg: vertical line left of the cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 top-0 -left-3 w-[2px] rounded-full bg-white/10 lg:hidden"
      >
        <motion.div
          style={verticalStyle}
          className="h-full w-full origin-top rounded-full bg-[#52dec5] shadow-[0_0_10px_rgba(82,222,197,0.55)]"
        />
      </div>
    </>
  );
};

export default ExperienceProgressLine;
