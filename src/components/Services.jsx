import { useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { skillsContent } from '../data/portfolioData';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { SPRING_SCROLL } from '../utils/motion';
import SectionHeader from './SectionHeader';

const positionPathDot = (path, dotGroup, value) => {
  if (!path || !dotGroup) return;
  const total = path.getTotalLength();
  if (!total) return;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  const point = path.getPointAtLength(total * clamped);
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
  dotGroup.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
};

const TagCard = ({
  number,
  title,
  text,
  className,
  aosDelay,
  aosType,
  active,
}) => (
  <div
    data-aos={aosType || 'fade-up'}
    data-aos-delay={aosDelay}
    className={`relative w-full max-w-[20rem] sm:w-80 z-10 ${className}`}
  >
    <span
      aria-hidden="true"
      className={`lg:hidden pointer-events-none absolute -left-[2rem] top-8 z-20 flex h-4 w-4 items-center justify-center rounded-full border bg-navy transition-colors duration-500 ${
        active
          ? 'border-brand shadow-[0_0_14px_rgba(82,222,197,0.4)]'
          : 'border-brand/40'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
          active ? 'bg-brand' : 'bg-brand/50'
        }`}
      />
    </span>
    <div
      data-tag-card=""
      className={`w-full rounded-[2rem] p-2 relative flex flex-col items-center hover:scale-[1.02] transition-all duration-[var(--motion-reveal)] ease-out-expo ${
        active
          ? 'border border-brand-400 bg-surface-active shadow-[0_20px_50px_rgba(82,222,197,0.16)]'
          : 'bg-surface border border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.18)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]'
      }`}
    >
      {/* The hole punch */}
    <div className="w-5 h-5 bg-gradient-to-br from-gray-300 to-gray-100 rounded-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] absolute top-4 border border-gray-300 z-10 flex items-center justify-center">
      <div className="w-2 h-2 bg-gray-800 rounded-full opacity-20"></div>
    </div>

    {/* Inner container */}
    <div
      className={`w-full h-full rounded-[1.5rem] mt-8 p-4 md:p-8 flex flex-col min-h-0 md:min-h-[220px] transition-colors duration-[var(--motion-reveal)] ease-out-expo ${
        active ? 'bg-brand-900/40' : 'bg-navy'
      }`}
    >
      <span
        className={`text-lg md:text-xl font-bold mb-1 md:mb-2 font-serif italic transition-colors duration-[var(--motion-reveal)] ease-out-expo ${
          active ? 'text-brand-200' : 'text-white/55'
        }`}
      >
        {number}
      </span>

      <h3 className="text-xl md:text-2xl font-black mb-2 md:mb-3 tracking-tight transition-colors duration-[var(--motion-reveal)] ease-out-expo text-white">
        {title}
      </h3>

      <p
        className={`text-sm leading-relaxed font-medium transition-colors duration-[var(--motion-reveal)] ease-out-expo ${
          active ? 'text-brand-100' : 'text-white/70'
        }`}
      >
        {text}
      </p>
    </div>
    </div>
  </div>
);

const Services = () => {
  const sectionRef = useRef(null);
  const thresholdsRef = useRef([]);
  const activeCountRef = useRef(0);
  const desktopPathRef = useRef(null);
  const pathDotRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeCount, setActiveCount] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start center', 'end center'],
  });

  const progressPathLength = useSpring(scrollYProgress, SPRING_SCROLL);

  // Traveling dot fades in as the line starts and the arrowhead appears at the end.
  const dotOpacity = useTransform(progressPathLength, [0.02, 0.1], [0, 1]);
  const arrowOpacity = useTransform(progressPathLength, [0.92, 1], [0, 1]);

  const syncPathDot = (value) => {
    positionPathDot(desktopPathRef.current, pathDotRef.current, value);
  };

  // Measure each card's activation point once per layout change instead of
  // reading bounding rects for every card on every scroll frame.
  useLayoutEffect(() => {
    if (prefersReducedMotion) {
      // The render path already disables activation under reduced motion.
      thresholdsRef.current = [];
      activeCountRef.current = 0;
      return undefined;
    }

    const section = sectionRef.current;
    if (!section) return undefined;

    let frameId = null;
    let cancelled = false;

    const syncFromProgress = () => {
      const thresholds = thresholdsRef.current;
      const count = thresholds.filter(
        (threshold) => progressPathLength.get() >= threshold
      ).length;
      if (count !== activeCountRef.current) {
        activeCountRef.current = count;
        setActiveCount(count);
      }
    };

    const measure = () => {
      frameId = null;
      const sectionRect = section.getBoundingClientRect();
      const height = sectionRect.height || 1;
      thresholdsRef.current = [
        ...section.querySelectorAll('[data-tag-card]'),
      ].map((card) => {
        const cardRect = card.getBoundingClientRect();
        return (cardRect.top - sectionRect.top + 50) / height;
      });
      syncPathDot(progressPathLength.get());
      syncFromProgress();
    };

    const scheduleMeasure = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(measure);
    };

    measure();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    resizeObserver?.observe(section);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    document.fonts?.ready?.then(() => {
      if (!cancelled) scheduleMeasure();
    });

    return () => {
      cancelled = true;
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [prefersReducedMotion, progressPathLength]);

  useMotionValueEvent(progressPathLength, 'change', (latest) => {
    if (prefersReducedMotion) return;
    syncPathDot(latest);
    const thresholds = thresholdsRef.current;
    if (thresholds.length === 0) return;

    const count = thresholds.filter((threshold) => latest >= threshold).length;
    if (count !== activeCountRef.current) {
      activeCountRef.current = count;
      setActiveCount(count);
    }
  });

  const pathLength = prefersReducedMotion ? 1 : progressPathLength;

  return (
    <section
      id="process"
      ref={sectionRef}
      className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans"
    >
      <div className="max-w-6xl mx-auto relative lg:h-[1320px]">

        {/* Header Content */}
        <SectionHeader
          eyebrow={skillsContent.badge}
          title={
            <>
              {skillsContent.heading}
              {/* Hand-drawn arrow */}
              <svg className="absolute -bottom-10 right-10 w-12 h-12 text-brand/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" className="hidden" />
                <path d="M4 4 Q 10 10 15 15 M 15 15 L 10 15 M 15 15 L 15 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          }
          description={skillsContent.description}
          titleClassName="relative"
          descriptionClassName="max-w-sm"
          className="lg:absolute lg:top-10 lg:left-0 lg:w-[450px] z-20 mb-8 md:mb-12 lg:mb-0"
        />

        {/* Desktop SVG Animated Dashed Line */}
        <svg
          className="hidden lg:block absolute top-0 left-0 w-full h-[1320px] pointer-events-none z-0"
          viewBox="0 0 1000 1600"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          {/* Glowing green dashed line revealed on scroll */}
          <motion.path
            ref={desktopPathRef}
            d="M 650,350 C 400,450 200,550 300,750 C 400,950 750,900 700,1100 C 640,1260 430,1310 430,1420 C 430,1475 505,1472 575,1448"
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="2.5"
            strokeDasharray="8 10"
            style={{ pathLength }}
            filter="url(#glow)"
          />
          {/* Arrowhead drawn in once the line reaches the final step */}
          <motion.path
            d="M 554,1467 L 575,1448 L 547,1446"
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={prefersReducedMotion ? { opacity: 1 } : { opacity: arrowOpacity }}
            filter="url(#glow)"
          />
          {/* Traveling dot riding the revealed path */}
          <motion.g
            ref={pathDotRef}
            transform="translate(650 350)"
            style={{ opacity: prefersReducedMotion ? 0 : dotOpacity }}
          >
            <circle r="13" fill="var(--color-brand)" opacity="0.18" />
            <circle r="6" fill="var(--color-brand)" />
            <circle r="2.4" fill="#fff" />
          </motion.g>
        </svg>

        {/* Cards Container */}
        <div className="flex flex-col gap-4 md:gap-8 items-stretch lg:items-center lg:block relative z-10 w-full pt-2 lg:pt-0 pb-4 lg:pb-0 pl-9 lg:pl-0">

          {/* Mobile/tablet visible rail beside the cards (desktop keeps the SVG path) */}
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute left-[11px] top-4 bottom-4 w-[2px] rounded-full bg-gradient-to-b from-brand/75 via-brand/35 to-brand/10"
          />

          {skillsContent.cards.map((card, index) => {
            const positions = [
              "lg:absolute lg:top-[220px] lg:right-[10%] lg:rotate-6",
              "lg:absolute lg:top-[510px] lg:left-[10%] lg:-rotate-6",
              "lg:absolute lg:top-[760px] lg:right-[15%] lg:rotate-3",
              "lg:absolute lg:top-[1000px] lg:left-[25%] lg:-rotate-3",
            ];
            const aosTypes = ["fade-left", "fade-right", "fade-left", "fade-right"];
            const aosDelays = ["100", "200", "300", "400"];

            return (
              <TagCard
                key={card.number}
                number={card.number}
                title={card.title}
                text={card.text}
                className={positions[index]}
                aosType={aosTypes[index]}
                aosDelay={aosDelays[index]}
                active={!prefersReducedMotion && index < activeCount}
              />
            );
          })}

          {/* Hand-drawn end text */}
          <div
            data-aos="fade-in"
            data-aos-delay="600"
            className="hidden lg:block absolute top-[1210px] left-[60%] font-['Caveat',cursive] text-3xl text-white/60 rotate-6"
          >
            {skillsContent.endText}
          </div>

        </div>

      </div>
    </section>
  );
};

export default Services;
