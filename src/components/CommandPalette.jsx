import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { personalInfo, projects, socialLinks } from '../data/portfolioData';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { scrollToSection, scrollToTop } from '../utils/scroll';
import { DURATION, EASE_OUT_EXPO } from '../utils/motion';

const SECTION_ITEMS = [
  { id: 'hero', label: 'Home', description: 'Back to the top', keywords: 'start beginning home' },
  { id: 'about', label: 'About', description: 'Background and profile', keywords: 'bio summary experience profile' },
  { id: 'skills', label: 'Skills', description: 'Technical skills and tools', keywords: 'skills capabilities technologies stack' },
  { id: 'process', label: 'Process', description: 'How I build applications', keywords: 'process workflow understand design build refine' },
  { id: 'projects', label: 'Projects', description: 'Featured work and case details', keywords: 'work portfolio projects' },
  { id: 'expertise', label: 'Expertise', description: 'Areas of technical capability', keywords: 'expertise what i do capabilities services' },
  { id: 'experience', label: 'Experience', description: 'Roles, internships and training', keywords: 'work history jobs internships' },
  { id: 'education', label: 'Education', description: 'Degree and academic score', keywords: 'college degree btech education' },
  { id: 'certifications', label: 'Certifications', description: 'Certificates and courses', keywords: 'certificates courses training' },
  { id: 'contact', label: 'Contact', description: 'Send a message or connect', keywords: 'hire email message touch' },
];

const SearchIcon = () => (
  <svg className="h-4 w-4 shrink-0 text-brand-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

const normalize = (value) => (value || '').toLowerCase().replace(/\s+/g, ' ').trim();

const openInNewTab = (url) => {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

const downloadFile = (url, filename) => {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

const PalettePanel = ({ inputRef, closeButtonRef, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const { groups, flatItems } = useMemo(() => {
    const q = normalize(query);
    const matches = (...values) => !q || values.some((value) => normalize(value).includes(q));

    const rawGroups = [];

    const sectionMatches = SECTION_ITEMS.filter((item) =>
      matches(item.label, item.description, item.keywords)
    ).map((item) => ({
      id: `section-${item.id}`,
      type: 'section',
      sectionId: item.id,
      label: item.label,
      meta: item.description,
    }));
    if (sectionMatches.length > 0) rawGroups.push({ label: 'Navigate', items: sectionMatches });

    const projectMatches = projects
      .filter((project) =>
        matches(
          project.title,
          project.number && `Project ${project.number}`,
          project.badge,
          ...(project.categories || []),
          ...(project.techTags || []),
          project.description
        )
      )
      .map((project) => ({
        id: `project-${project.id}`,
        type: 'project',
        projectId: project.id,
        label: project.title,
        meta: [`Project ${project.number}`, ...(project.categories || [])].join(' · '),
      }));
    if (projectMatches.length > 0) rawGroups.push({ label: 'Projects', items: projectMatches });

    const links = [
      {
        id: 'link-github',
        label: 'GitHub',
        meta: 'github.com/ManojManasseh12',
        url: socialLinks.github,
        keywords: 'code repositories github',
      },
      {
        id: 'link-linkedin',
        label: 'LinkedIn',
        meta: 'linkedin.com/in/manoj-ramesh-786188283',
        url: socialLinks.linkedin,
        keywords: 'connect profile linkedin',
      },
      {
        id: 'link-email',
        label: 'Email',
        meta: personalInfo.emails.primary,
        url: `mailto:${personalInfo.emails.primary}`,
        keywords: 'mail contact message email',
      },
      {
        id: 'link-resume',
        label: 'Download Resume',
        meta: 'PDF · Manoj R',
        url: personalInfo.resumeUrl,
        download: personalInfo.resumeUrl.split('/').pop(),
        keywords: 'cv pdf resume download',
      },
    ]
      .filter((item) => matches(item.label, item.meta, item.keywords))
      .map((item) => ({ ...item, type: 'link' }));
    if (links.length > 0) rawGroups.push({ label: 'Links', items: links });

    let index = 0;
    const indexedGroups = rawGroups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, index: index++ })),
    }));

    return { groups: indexedGroups, flatItems: indexedGroups.flatMap((group) => group.items) };
  }, [query]);

  const safeActiveIndex = flatItems.length === 0 ? -1 : Math.min(activeIndex, flatItems.length - 1);
  const activeItem = safeActiveIndex >= 0 ? flatItems[safeActiveIndex] : null;

  useEffect(() => {
    if (!activeItem) return;
    const element = document.getElementById(`palette-item-${activeItem.id}`);
    element?.scrollIntoView({ block: 'nearest' });
  }, [activeItem]);

  const runItem = (item) => {
    if (!item) return;

    if (item.type === 'section') {
      onClose();
      if (item.sectionId === 'hero') {
        scrollToTop();
      } else {
        scrollToSection(`#${item.sectionId}`);
      }
      return;
    }

    if (item.type === 'project') {
      onClose();
      // Open after the palette's cleanup has restored focus/scroll, so the
      // project modal records the right trigger element.
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: item.projectId }));
      });
      return;
    }

    if (item.download) {
      downloadFile(item.url, item.download);
      onClose();
      return;
    }

    onClose();
    if (item.url.startsWith('mailto:')) {
      window.location.href = item.url;
    } else {
      openInNewTab(item.url);
    }
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (flatItems.length > 0) setActiveIndex((index) => (index + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (flatItems.length > 0) setActiveIndex((index) => (index - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      if (flatItems.length > 0) setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      if (flatItems.length > 0) setActiveIndex(flatItems.length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runItem(activeItem);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
        <SearchIcon />
        <input
          ref={inputRef}
          id="command-palette-input"
          data-palette-input=""
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-palette-list"
          aria-autocomplete="list"
          aria-activedescendant={activeItem ? `palette-item-${activeItem.id}` : undefined}
          aria-label="Search sections, projects, and links"
          placeholder="Search sections, projects, links…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          autoComplete="off"
          spellCheck="false"
          className="min-w-0 flex-1 rounded-lg bg-transparent text-base font-medium text-white outline-none placeholder-white/50"
        />
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close quick search"
          data-palette-close=""
          className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/5 p-2 text-white/80 transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-white hover:text-navy active:scale-95"
        >
          <CloseIcon />
        </button>
      </div>

      <div
        id="command-palette-list"
        role="listbox"
        aria-label="Quick search results"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 sm:px-3"
      >
        {flatItems.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-semibold text-white/75">
              No matches for “{query.trim()}”
            </p>
            <p className="mt-1.5 text-xs text-white/60">
              Try “projects”, “React”, “contact” or “resume”.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.label} role="group" aria-label={group.label} className="mb-1 last:mb-0">
              <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
                {group.label}
              </p>
              {group.items.map((item) => {
                const isActive = activeItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    id={`palette-item-${item.id}`}
                    role="option"
                    aria-selected={isActive}
                    data-palette-item={item.type}
                    onMouseEnter={() => setActiveIndex(item.index)}
                    onClick={() => runItem(item)}
                    className={`flex w-full cursor-pointer select-none items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left transition-colors duration-[var(--motion-micro)] active:scale-[0.99] ${
                      isActive
                        ? 'bg-brand-500/15 text-white'
                        : 'text-white/75 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.label}</span>
                      {item.meta && (
                        <span
                          className={`mt-0.5 block truncate text-xs ${
                            isActive ? 'text-brand-300' : 'text-white/60'
                          }`}
                        >
                          {item.meta}
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold sm:inline-flex ${
                        isActive
                          ? 'border-brand-500/30 bg-brand-500/15 text-brand-300'
                          : 'border-white/10 bg-white/5 text-white/65'
                      }`}
                    >
                      {item.download ? '↓' : item.type === 'link' ? '↗' : '↵'}
                    </span>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 text-[11px] font-medium text-white/60 sm:px-5">
        <span className="hidden sm:inline">↑↓ to navigate · ↵ to select · esc to close</span>
        <span className="sm:hidden">Tap a result to open</span>
        <span className="font-mono text-white/65">
          {flatItems.length} result{flatItems.length === 1 ? '' : 's'}
        </span>
      </div>
    </>
  );
};

const CommandPalette = ({ open, onClose }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Lock page scroll, move focus into the search field, trap Tab and restore
  // focus on close.
  useEffect(() => {
    if (!open) return undefined;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const frameId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      const input = inputRef.current;
      const closeButton = closeButtonRef.current;
      if (!dialog || !input || !closeButton) return;

      const active = document.activeElement;
      if (!dialog.contains(active)) {
        event.preventDefault();
        input.focus();
      } else if (event.shiftKey && active === input) {
        event.preventDefault();
        closeButton.focus();
      } else if (!event.shiftKey && active === closeButton) {
        event.preventDefault();
        input.focus();
      } else if (active !== input && active !== closeButton) {
        event.preventDefault();
        input.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      const previousFocus = previousFocusRef.current;
      if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="command-palette"
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] sm:pt-[14vh]"
          role="presentation"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 1, transition: { duration: 0 } }
              : { opacity: 0, transition: { duration: DURATION.micro, ease: EASE_OUT_EXPO } }
          }
          transition={
            prefersReducedMotion ? { duration: 0 } : { duration: DURATION.micro, ease: EASE_OUT_EXPO }
          }
        >
          <div
            aria-hidden="true"
            data-palette-backdrop=""
            onClick={onClose}
            className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            data-command-palette=""
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0 } }
                : { opacity: 0, y: -8, scale: 0.98, transition: { duration: DURATION.micro, ease: EASE_OUT_EXPO } }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: DURATION.standard, ease: EASE_OUT_EXPO }
            }
            className="relative z-10 flex max-h-[72dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-surface-deep shadow-[0_30px_90px_rgba(0,0,0,0.6)] outline-none"
          >
            <PalettePanel inputRef={inputRef} closeButtonRef={closeButtonRef} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CommandPalette;
