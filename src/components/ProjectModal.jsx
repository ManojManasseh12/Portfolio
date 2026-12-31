import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icons';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import { DURATION, EASE_OUT_EXPO } from '../utils/motion';

const CloseIcon = () => (
  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const LockIcon = () => (
  <svg className="mt-[2px] h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const GitHubIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
  </svg>
);

const ExternalIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

const ProjectModal = ({ project, thumbnail, onClose }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Lock page scroll, move focus into the dialog, trap Tab and restore focus on close.
  useEffect(() => {
    if (!project) return undefined;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const frameId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled])')].filter(
        (el) => el.getClientRects().length > 0
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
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
  }, [project, onClose]);

  if (typeof document === 'undefined') return null;

  const linkItems = project
    ? [
        project.links?.github && {
          key: 'github',
          label: 'GitHub',
          href: project.links.github,
          primary: false,
          icon: <GitHubIcon />,
        },
        project.links?.demo && {
          key: 'demo',
          label: 'Live Demo',
          href: project.links.demo,
          primary: true,
          icon: <ExternalIcon />,
        },
        project.links?.frontendDemo && {
          key: 'frontendDemo',
          label: 'Frontend Demo',
          href: project.links.frontendDemo,
          primary: true,
          icon: <ExternalIcon />,
        },
        project.links?.backendApi && {
          key: 'backendApi',
          label: 'Backend API',
          href: project.links.backendApi,
          primary: false,
          icon: <ExternalIcon />,
        },
      ].filter(Boolean)
    : [];

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal"
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          role="presentation"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 1, transition: { duration: 0 } }
              : { opacity: 0, transition: { duration: DURATION.micro, ease: EASE_OUT_EXPO } }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: DURATION.micro, ease: EASE_OUT_EXPO }
          }
        >
          <div
            aria-hidden="true"
            data-modal-backdrop=""
            onClick={onClose}
            className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            data-project-modal={project.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`project-modal-title-${project.id}`}
            aria-describedby={`project-modal-desc-${project.id}`}
            tabIndex={-1}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0 } }
                : { opacity: 0, y: 10, scale: 0.98, transition: { duration: DURATION.micro, ease: EASE_OUT_EXPO } }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: DURATION.standard, ease: EASE_OUT_EXPO }
            }
            className="relative z-10 flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-surface-deep shadow-[0_30px_90px_rgba(0,0,0,0.6)] outline-none"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {project.badge && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-400">
                      {project.badgeIcon && <Icon name={project.badgeIcon} className="h-3.5 w-3.5" />}
                      {project.badge}
                    </span>
                  )}
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                    Project {project.number}
                  </span>
                </div>
                <h3
                  id={`project-modal-title-${project.id}`}
                  className="mt-3 text-2xl font-black tracking-tight text-white md:text-3xl"
                >
                  {project.title}
                </h3>
                {project.categories?.length > 0 && (
                  <p className="mt-2 text-xs font-semibold text-white/60">
                    {project.categories.join(' · ')}
                  </p>
                )}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                data-modal-close=""
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-white hover:text-navy active:scale-95"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">
              {thumbnail ? (
                <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-black/20 shadow-lg">
                  <img
                    src={thumbnail}
                    alt={`${project.title} — project preview`}
                    decoding="async"
                    width={1200}
                    height={675}
                    className="max-h-[280px] w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="relative mb-6 flex min-h-[150px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-surface p-6"
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(82,222,197,0.18),transparent_55%)]" />
                  <div className="relative flex items-center justify-between">
                    <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
                      Project {project.number}
                    </span>
                    <Icon name="code" className="h-4 w-4 text-brand/80" />
                  </div>
                  <div className="relative mt-6">
                    <p className="text-lg font-black leading-tight text-white lg:text-xl">
                      {project.title}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                      {project.techTags.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                </div>
              )}

              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
                Overview
              </p>
              <p
                id={`project-modal-desc-${project.id}`}
                className="max-w-2xl text-sm font-medium leading-relaxed text-white/75 md:text-base"
              >
                {project.description}
              </p>

              <div className="mt-6">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                  Tech stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.techTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-white/70 transition-colors duration-[var(--motion-standard)] hover:border-brand-500/30 hover:bg-brand-500/15 hover:text-brand-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {project.note && (
                <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-white/70">
                  <LockIcon />
                  <p className="text-xs leading-relaxed">{project.note}</p>
                </div>
              )}

              {linkItems.length > 0 && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {linkItems.map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-[var(--motion-standard)] ease-out-expo active:scale-95 md:min-h-0 ${
                        link.primary
                          ? 'bg-brand text-navy hover:bg-brand-400 hover:shadow-[0_0_20px_rgba(82,222,197,0.2)]'
                          : 'border border-white/20 bg-white/10 text-white hover:bg-white hover:text-black'
                      }`}
                    >
                      {link.icon}
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ProjectModal;
