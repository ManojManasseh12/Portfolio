import { useCallback, useEffect, useState } from 'react';
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import CommandPalette from './components/CommandPalette'
import Hero from './components/Hero'
import About from './components/About'
import TechnicalSkills from './components/TechnicalSkills'
import Services from './components/Services'
import Projects from './components/Projects'
import Expertise from './components/Expertise'
import Internships from './components/Internships'
import Education from './components/Education'
import Certificates from './components/Certificates'
import Contact from './components/Contact'
import Footer from './components/Footer'
import usePrefersReducedMotion from './hooks/usePrefersReducedMotion';
import { initAos } from './utils/aos';

function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const handlePreloaderFinish = useCallback(() => setHeroReady(true), []);
  const openPalette = useCallback(() => setIsPaletteOpen(true), []);
  const closePalette = useCallback(() => setIsPaletteOpen(false), []);

  // Wait for the preloader so entrance animations don't play while hidden.
  useEffect(() => {
    if (!heroReady || prefersReducedMotion) return undefined;
    return initAos();
  }, [heroReady, prefersReducedMotion]);

  // Global ⌘K / Ctrl+K quick-search shortcut.
  useEffect(() => {
    const handleKeyDown = (event) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (!isShortcut) return;
      event.preventDefault();
      // Only suspend the shortcut for the boot preloader and an open project
      // modal — unrelated status messages (e.g. contact success) must not block it.
      if (document.querySelector('[data-preloader]') || document.querySelector('[data-project-modal]')) return;
      setIsPaletteOpen((open) => !open);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <Preloader onFinish={handlePreloaderFinish} />
      <Navbar />
      <main>
        <Hero ready={heroReady} />
        <About />
        <TechnicalSkills />
        <Services />
        <Projects />
        <Expertise />
        <Internships />
        <Education />
        <Certificates />
        <Contact />
      </main>
      <Footer onOpenPalette={openPalette} />
      <CommandPalette open={isPaletteOpen} onClose={closePalette} />
    </>
  )
}

export default App
