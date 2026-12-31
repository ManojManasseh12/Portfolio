import { useState, useEffect, useRef } from 'react';
import { personalInfo } from '../data/portfolioData';
import { scrollToSection, scrollToTop } from '../utils/scroll';
import useMagnetic from '../hooks/useMagnetic';

const NAV_LINKS = [
  { label: 'Home', id: 'hero' },
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Education', id: 'education' },
  { label: 'Contact', id: 'contact' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const menuButtonRef = useRef(null);
  const progressRef = useRef(null);
  const scrolledRef = useRef(false);
  const activeSectionRef = useRef('hero');
  const hireMeRef = useRef(null);

  useMagnetic(hireMeRef, { strength: 0.18, max: 6 });

  // One rAF-throttled scroll listener drives the scroll progress bar, the
  // scrolled navbar style, and the active section link.
  useEffect(() => {
    let frameId = null;

    const update = () => {
      frameId = null;
      const scrollY = window.scrollY;

      const nextScrolled = scrollY > 50;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const threshold = window.innerHeight * 0.35;
      let current = 'hero';
      for (const link of NAV_LINKS) {
        if (link.id === 'hero') continue;
        const section = document.getElementById(link.id);
        if (section && section.getBoundingClientRect().top <= threshold) {
          current = link.id;
        }
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    const schedule = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Close the mobile menu with Escape and return focus to the toggle.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleNavClick = (e, link) => {
    e.preventDefault();
    if (link.id === 'hero') {
      scrollToTop();
    } else {
      scrollToSection(`#${link.id}`);
    }
  };

  const handleHireMe = (e) => {
    e.preventDefault();
    scrollToSection('#contact');
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isOpen ? 'bg-black/95 border-b border-white/10 py-4 backdrop-blur-md shadow-2xl' : isScrolled ? 'bg-black/85 backdrop-blur-md border-b border-white/10 py-4 shadow-lg' : 'bg-transparent py-6'}`}>
      {/* Scroll progress line */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-brand-600 via-brand to-brand-200"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">

        {/* Left Side: Logo/Name */}
        <div className="flex items-center">
          <a href="#" className="text-white text-2xl font-black tracking-tight whitespace-nowrap">
            {personalInfo.brandName}<span className="text-brand-500">.</span>
          </a>
        </div>

        {/* Center: Desktop Menu Links */}
        <div className="hidden lg:flex items-center space-x-5 xl:space-x-8 text-sm xl:text-base">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.id === 'hero' ? '#' : `#${link.id}`}
                onClick={(e) => handleNavClick(e, link)}
                aria-current={isActive ? 'location' : undefined}
                className={`font-medium relative group transition-colors duration-[var(--motion-standard)] ease-out-expo cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                {link.label}
                {/* Smooth hover / active underline */}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-brand-500 transition-all duration-[var(--motion-standard)] ease-out-expo ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            );
          })}
        </div>

        <div className="hidden lg:block shrink-0">
          <a
            ref={hireMeRef}
            href="#contact"
            onClick={handleHireMe}
            className="px-5 lg:px-6 py-2 lg:py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] transition-all duration-[var(--motion-standard)] ease-out-expo active:scale-95 backdrop-blur-md cursor-pointer whitespace-nowrap text-sm lg:text-base inline-block"
          >
            Hire Me
          </a>
        </div>

        {/* Mobile Hamburger Menu Icon */}
        <div className="lg:hidden flex items-center">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="inline-flex h-11 w-11 items-center justify-center text-white rounded-md transition-transform duration-[var(--motion-micro)] ease-out-expo active:scale-90"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Menu */}
      <div
        id="mobile-navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`lg:hidden absolute top-full left-0 w-full transition-all duration-300 overflow-hidden ${
          isOpen ? 'max-h-[32rem] py-4 opacity-100 bg-black/95 border-b border-white/10 shadow-2xl backdrop-blur-md' : 'max-h-0 opacity-0 bg-transparent'
        }`}
      >
        <div className="flex flex-col px-6 space-y-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.id === 'hero' ? '#' : `#${link.id}`}
              onClick={(e) => { handleNavClick(e, link); setIsOpen(false); }}
              aria-current={activeSection === link.id ? 'location' : undefined}
              className={`flex min-h-11 items-center font-bold text-lg border-b border-white/20 transition-colors cursor-pointer hover:text-brand ${
                activeSection === link.id ? 'text-brand' : 'text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-4 pb-2">
             <a
               href="#contact"
               onClick={(e) => { handleHireMe(e); setIsOpen(false); }}
               className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-white px-6 py-3 text-center font-black text-brand-700 shadow-lg transition-colors duration-[var(--motion-standard)] ease-out-expo hover:bg-brand hover:text-navy active:scale-95 cursor-pointer"
             >
               Hire Me
             </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
