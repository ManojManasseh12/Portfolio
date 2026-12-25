import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

// Optional: drop a video at src/assets/hero/hero.mp4 to enable the background reel.
const heroVideos = import.meta.glob('../assets/hero/hero.mp4', { eager: true, import: 'default' });
const heroVideo = Object.values(heroVideos)[0];
const heroPhotos = import.meta.glob('../assets/about/avatar-formal.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const heroPhoto = Object.values(heroPhotos)[0];
import { heroContent, personalInfo, socialLinks } from '../data/portfolioData';
import Typewriter from './Typewriter';
import { scrollToSection } from '../utils/scroll';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import useMagnetic from '../hooks/useMagnetic';
import { DURATION, EASE_OUT_EXPO } from '../utils/motion';

const titlePhrases =
  heroContent.titlePhrases?.length > 0
    ? heroContent.titlePhrases
    : [heroContent.titleHighlight];

const Hero = ({ ready = true }) => {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const primaryCtaRef = useRef(null);
  const secondaryCtaRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useMagnetic(primaryCtaRef);
  useMagnetic(secondaryCtaRef);

  // Pause decorative CSS loops while the hero is offscreen or the tab is hidden.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let inView = true;
    const syncPausedState = () => {
      const paused = !inView || document.hidden;
      if (paused) {
        section.setAttribute('data-ambient-paused', 'true');
      } else {
        section.removeAttribute('data-ambient-paused');
      }
    };

    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          syncPausedState();
        },
        { threshold: 0 }
      );
      observer.observe(section);
    }

    document.addEventListener('visibilitychange', syncPausedState);
    syncPausedState();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPausedState);
    };
  }, []);

  // Subtle pointer parallax for the aurora and portrait (fine pointers only).
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    let frameId = null;
    let targetX = 0;
    let targetY = 0;

    const apply = () => {
      frameId = null;
      section.style.setProperty('--hero-px', targetX.toFixed(3));
      section.style.setProperty('--hero-py', targetY.toFixed(3));
    };

    const schedule = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(apply);
    };

    const handlePointerMove = (event) => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      schedule();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      section.style.removeProperty('--hero-px');
      section.style.removeProperty('--hero-py');
    };
  }, [prefersReducedMotion]);

  const toggleVideo = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  return (
    <section ref={sectionRef} id="hero" className="relative w-full h-dvh overflow-hidden bg-navy">
      {/* Background: optional video, otherwise a dark gradient */}
      {heroVideo ? (
        <video
          ref={videoRef}
          loop
          muted={isMuted}
          playsInline
          className="absolute top-0 left-0 w-full h-full object-cover z-0"
          style={{ objectPosition: 'center 25%' }}
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
      ) : (
        <>
          <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_75%_30%,rgba(82,222,197,0.18),transparent_55%),radial-gradient(circle_at_10%_90%,rgba(82,222,197,0.08),transparent_50%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div className="hero-aurora-blob hero-aurora-blob--a hero-parallax hero-parallax--far ambient-loop" />
            <div className="hero-aurora-blob hero-aurora-blob--b hero-parallax hero-parallax--near ambient-loop" />
          </div>
        </>
      )}

      {/* Left Floating Social Bar for Large Screens */}
      <div className="hidden lg:flex flex-col gap-6 fixed left-6 top-1/2 -translate-y-1/2 z-50 mix-blend-difference">
        <a 
          href={socialLinks.github} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-white/60 hover:text-white transition-all duration-300 transform hover:scale-125"
          aria-label="GitHub"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
          </svg>
        </a>
        <a 
          href={socialLinks.linkedin} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-white/60 hover:text-white transition-all duration-300 transform hover:scale-125"
          aria-label="LinkedIn"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
          </svg>
        </a>
      </div>

      {/* Content Container */}
      <div className="absolute inset-0 z-20 px-6 pb-24 md:pb-10 md:px-12 pt-32 md:pt-36 max-w-7xl mx-auto flex flex-col md:flex-row justify-center md:justify-between items-center md:items-center gap-10 md:gap-8 text-left w-full">

        {/* Left Side: Text and Buttons */}
        <div className="flex flex-col items-start text-left max-w-2xl w-full">
          {/* Mobile / Hero inline socials */}
          <div 
            data-aos="fade-up"
            data-aos-delay="100"
            className="flex items-center gap-4 mb-4 lg:hidden"
          >
            <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white" aria-label="GitHub">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white" aria-label="LinkedIn">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
            </a>
          </div>

          {/* Main Heading */}
          <h1 
            data-aos="fade-up"
            className="text-white text-3xl md:text-5xl font-bold mb-4 tracking-tight"
          >
            <span className="sr-only">
              {heroContent.greeting}, {heroContent.titleHighlight}
            </span>
            <span aria-hidden="true">
              {heroContent.greeting}, <br />{' '}
              <span className="text-brand">
                <Typewriter phrases={titlePhrases} ready={ready} />
              </span>
            </span>
          </h1>

          {/* Subheading */}
          <p 
            data-aos="fade-up"
            data-aos-delay="200"
            className="text-white text-sm md:text-lg font-semibold mb-8 max-w-md drop-shadow-md"
          >
            {heroContent.subtitle}
          </p>

          {/* Buttons */}
          <div 
            data-aos="fade-up"
            data-aos-delay="400"
            className="flex flex-row flex-wrap items-center gap-3 w-full"
          >
            {/* Primary Button */}
            <a
              ref={primaryCtaRef}
              href={heroContent.ctaPrimary.href}
              onClick={(e) => { e.preventDefault(); scrollToSection(heroContent.ctaPrimary.href); }}
              className="px-4 py-2 md:px-6 md:py-2 text-xs md:text-base rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition-all duration-[var(--motion-standard)] ease-out-expo transform hover:scale-105 active:scale-95 shadow-md cursor-pointer"
            >
              {heroContent.ctaPrimary.text}
            </a>
            
            {/* Secondary Button - Glassmorphism style */}
            <a
              ref={secondaryCtaRef}
              href={heroContent.ctaSecondary.href}
              onClick={(e) => { e.preventDefault(); scrollToSection(heroContent.ctaSecondary.href); }}
              className="px-4 py-2 md:px-6 md:py-2 text-xs md:text-base rounded-full bg-black/40 border border-white text-white font-semibold hover:bg-black/60 transition-all duration-[var(--motion-standard)] ease-out-expo backdrop-blur-md active:scale-95 cursor-pointer"
            >
              {heroContent.ctaSecondary.text}
            </a>

            {/* Resume Download Button */}
            <a 
              href={heroContent.ctaResume.href}
              download
              className="px-4 py-2 md:px-6 md:py-2 text-xs md:text-base rounded-full bg-transparent border border-white/50 text-white font-semibold hover:bg-white hover:text-black transition-all duration-[var(--motion-standard)] ease-out-expo backdrop-blur-md active:scale-95 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {heroContent.ctaResume.text}
            </a>
          </div>
        </div>

        {/* Right Side: Portrait */}
        {!heroVideo && heroPhoto && (
          <div data-aos="zoom-in" data-aos-delay="400" className="relative hidden md:block shrink-0">
            <div className="relative animate-float ambient-loop">
              <div className="absolute -inset-4 rounded-full bg-brand/20 blur-2xl" />
              <div className="hero-orbit ambient-loop absolute -inset-2 z-10 rounded-full border-2 border-dashed border-brand/70">
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={ready || prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: DURATION.reveal, delay: 0.75, ease: EASE_OUT_EXPO }}
                  className="hero-orbit-badge hero-orbit-badge--react ambient-loop absolute z-20 hidden lg:inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-navy/85 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-100 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md whitespace-nowrap"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_rgba(82,222,197,0.85)]" />
                  React.js
                </motion.span>
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={ready || prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: DURATION.reveal, delay: 0.92, ease: EASE_OUT_EXPO }}
                  className="hero-orbit-badge hero-orbit-badge--ai ambient-loop absolute z-20 hidden lg:inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-navy/85 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-100 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md whitespace-nowrap"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_rgba(82,222,197,0.85)]" />
                  Gen AI
                </motion.span>
              </div>
              <img
                src={heroPhoto}
                alt={personalInfo.name}
                decoding="async"
                className="hero-parallax hero-parallax--portrait relative block max-w-none w-44 h-44 lg:w-72 lg:h-72 rounded-full object-cover object-top border-4 border-white/90 shadow-[0_20px_60px_rgba(82,222,197,0.20)]"
              />
            </div>
          </div>
        )}
        {heroVideo && (
<div 
          data-aos="zoom-in"
          data-aos-delay="600"
          className="mt-8 md:mt-0 flex flex-row md:flex-col items-center gap-2 md:gap-3 cursor-pointer group self-start md:self-auto"
          onClick={toggleVideo}
        >
          <div className="w-12 h-12 md:w-20 md:h-20 rounded-full border border-white/30 bg-black/20 backdrop-blur-md flex justify-center items-center group-hover:scale-110 group-hover:bg-brand transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_40px_rgba(82,222,197,0.25)]">
            {!isPlaying || isMuted ? (
              // Play Icon
              <svg className="w-5 h-5 md:w-8 md:h-8 text-white ml-0.5 md:ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              // Pause Icon
              <svg className="w-5 h-5 md:w-8 md:h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            )}
          </div>
          <span className="text-white text-[11px] md:text-xs font-bold tracking-widest uppercase opacity-70 group-hover:opacity-100 transition-opacity">
            {!isPlaying || isMuted ? "Play Reel" : "Pause"}
          </span>
        </div>
        )}
      </div>

      {/* Scroll Indicator */}
      <div 
        data-aos="fade-up"
        data-aos-delay="800"
        className="absolute bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 z-20"
      >
        <a 
          href="#about"
          onClick={(e) => { e.preventDefault(); scrollToSection('#about'); }}
          className="flex flex-col items-center gap-1 text-white/65 hover:text-white transition-colors duration-[var(--motion-standard)] animate-bounce ambient-loop cursor-pointer group"
          aria-label="Scroll down to About section"
        >
          <span className="text-[11px] uppercase tracking-widest font-mono text-white/60 group-hover:text-white/80">Scroll</span>
          <svg 
            className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" 
            fill="none" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth="2.5" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
          </svg>
        </a>
      </div>
    </section>
  );
};

export default Hero;
