import { useCallback, useEffect, useState } from 'react';
import { projects, socialLinks } from '../data/portfolioData';
import Icon from './Icons';
import ProjectEmblem from './ProjectEmblem';
import ProjectModal from './ProjectModal';
import ProjectSculpture from './ProjectSculpture';
import SectionHeader from './SectionHeader';
import Spotlight from './Spotlight';

// Optional: drop a 16:9 thumbnail at src/assets/projects/<project-id>.(png|jpg|webp)
const thumbnails = import.meta.glob('../assets/projects/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const thumbsById = Object.fromEntries(
  Object.entries(thumbnails).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url])
);
const thumbFor = (id) => thumbsById[id];

const DESKTOP_QUERY = '(min-width: 1024px)';
const SCULPTURE_SIZE = 220;

const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mediaQuery = window.matchMedia(query);
    const handleChange = () => setMatches(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, [query]);

  return matches;
};

const GitHubIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

const ProjectCard = ({ project, onOpen, showSculpture }) => {
  const thumbnail = thumbFor(project.id);
  return (
    <div
      data-project-card={project.id}
      className={`relative rounded-2xl p-[1px] group overflow-hidden transition-all duration-500 ${
        project.isFlagship 
          ? 'bg-gradient-to-br from-brand-500/50 via-white/10 to-brand-500/30 hover:from-brand-500 hover:via-brand-400/30 hover:to-brand-500/60' 
          : 'bg-white/10 hover:bg-white/20'
      }`}
    >
      <div className={`relative overflow-hidden rounded-2xl p-4 md:p-8 h-full transition-all duration-500 ${
        project.isFlagship 
          ? 'bg-surface-deep/95 group-hover:bg-surface-deep/90' 
          : 'bg-surface-alt/90 group-hover:bg-surface-alt/80'
      }`}>
      <Spotlight />
      <div className="relative z-10 flex flex-col md:flex-row items-start lg:items-center gap-4 md:gap-8">

        {/* Particle sculpture sits to the left of the 16:9 cover on desktop; the cover is on top below lg */}
        <div className="flex w-full shrink-0 flex-col md:order-2 md:w-56 lg:w-auto lg:flex-row lg:items-start lg:gap-4">
          {showSculpture && (
            <div
              data-project-sculpture-slot={project.id}
              className="flex shrink-0 items-center justify-center lg:w-[220px]"
            >
              <ProjectSculpture projectId={project.id} size={SCULPTURE_SIZE} />
            </div>
          )}

          {thumbnail ? (
            <div className="relative w-full shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-lg lg:w-72">
              <img
                src={thumbnail}
                alt={`${project.title} — project thumbnail`}
                loading="lazy"
                decoding="async"
                width={1200}
                height={675}
                className="w-full aspect-video object-cover transition-transform duration-[var(--motion-reveal)] ease-out-expo group-hover:scale-105"
              />
              <ProjectEmblem
                projectId={project.id}
                className="absolute right-2.5 top-2.5 h-11 w-11 lg:hidden"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="relative flex aspect-video w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-surface-deep p-4 shadow-lg md:p-5 lg:w-72"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(82,222,197,0.18),transparent_55%)]" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-300">
                  Project {project.number}
                </span>
                <Icon name="code" className="hidden h-4 w-4 text-brand/80 lg:block" />
              </div>
              <ProjectEmblem
                projectId={project.id}
                className="absolute right-3 top-3 h-10 w-10 lg:hidden"
              />
              <div className="relative">
                <p className="text-base font-black leading-tight text-white lg:text-lg">
                  {project.title}
                </p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">
                  {project.techTags.slice(0, 3).join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
      {/* Badge */}
      {project.badge && (
        <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400 md:mb-4">
          {project.badgeIcon && <Icon name={project.badgeIcon} className="w-3.5 h-3.5" />}
          {project.badge}
        </span>
      )}

      {/* Number + Title */}
      <div className="mb-2 flex items-baseline gap-3 md:mb-4 md:gap-4">
        <span className="text-3xl md:text-5xl font-black text-white/10 font-serif italic">{project.number}</span>
        <h3 className="text-xl md:text-3xl font-black text-white tracking-tight">{project.title}</h3>
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-3 max-w-2xl text-sm font-medium leading-relaxed text-white/70 md:mb-6 md:line-clamp-none md:text-base">
        {project.description}
      </p>

      {/* Tech Tags */}
      <div className="mb-4 flex flex-wrap gap-2 md:mb-8">
        {project.techTags.map((tag, index) => (
          <span 
            key={tag}
            className={`${index >= 3 ? 'hidden md:inline-flex' : 'inline-flex'} items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-white/70 transition-all duration-300 hover:border-brand-500/30 hover:bg-brand-500/20 hover:text-brand-300 cursor-default`}
          >
            {tag}
          </span>
        ))}
        {project.techTags.length > 3 && (
          <span className="inline-flex items-center rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-300 md:hidden">
            +{project.techTags.length - 3}
          </span>
        )}
      </div>

      {/* Private / client-owned note */}
      {project.note && (
        <div className="mt-5 hidden items-start gap-2 text-white/60 md:flex">
          <svg className="w-3.5 h-3.5 mt-[3px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span className="text-xs leading-relaxed max-w-xl">{project.note}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onOpen(project)}
          aria-haspopup="dialog"
          data-project-details={project.id}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-sm font-semibold text-brand-300 transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-brand hover:text-navy active:scale-95 md:min-h-0 md:w-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 17L17 7M17 7H9M17 7v8" />
          </svg>
          View Details
        </button>

        {/* GitHub */}
        {project.links?.github && (
          <a 
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-white hover:text-black active:scale-95 md:inline-flex group/btn"
          >
            <GitHubIcon />
            GitHub
          </a>
        )}

        {/* Live Demo (single) */}
        {project.links?.demo && (
          <a 
            href={project.links.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-navy transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-brand-400 hover:shadow-[0_0_20px_rgba(82,222,197,0.2)] active:scale-95 md:inline-flex"
          >
            <ExternalLinkIcon />
            Live Demo
          </a>
        )}

        {/* Frontend Demo (Karigar) */}
        {project.links?.frontendDemo && (
          <a 
            href={project.links.frontendDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-navy transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-brand-400 hover:shadow-[0_0_20px_rgba(82,222,197,0.2)] active:scale-95 md:inline-flex"
          >
            <ExternalLinkIcon />
            Frontend Demo
          </a>
        )}

        {/* Backend API (Karigar) */}
        {project.links?.backendApi && (
          <a 
            href={project.links.backendApi}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-all duration-[var(--motion-standard)] ease-out-expo hover:bg-white/20 active:scale-95 md:inline-flex"
          >
            <ExternalLinkIcon />
            Backend API
          </a>
        )}
      </div>
        </div>
      </div>
    </div>
  </div>
  );
};

const Projects = () => {
  const [activeProject, setActiveProject] = useState(null);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  const openProject = useCallback((project) => setActiveProject(project), []);
  const closeProject = useCallback(() => setActiveProject(null), []);

  // Command palette project picks open the matching detail modal.
  useEffect(() => {
    const handleOpenProject = (event) => {
      const project = projects.find((item) => item.id === event.detail);
      if (!project) return;
      setActiveProject(project);
    };

    window.addEventListener('portfolio:open-project', handleOpenProject);
    return () => window.removeEventListener('portfolio:open-project', handleOpenProject);
  }, []);

  return (
    <section id="projects" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto relative">
        
        {/* Header */}
        <SectionHeader
          eyebrow="Featured Projects"
          title={<>Work that speaks <br className="hidden md:block" />for itself</>}
          description="A selection of work spanning React.js frontends, CRM/ERP workflows, Generative AI and machine learning."
          className="mb-8 md:mb-12"
        />

        {/* Project Cards */}
        <div data-aos="fade-up" className="flex flex-col gap-3 md:gap-7">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={openProject}
              showSculpture={isDesktop}
            />
          ))}
        </div>

        {/* GitHub CTA */}
        <div data-aos="fade-up" data-aos-delay="500" className="mt-12 flex justify-center">
          <a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-8 py-4 rounded-full border border-white/20 text-white font-bold text-lg hover:bg-white hover:text-black active:scale-95 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] transition-all duration-[var(--motion-standard)] ease-out-expo group"
          >
            <GitHubIcon />
            Explore All My Repositories
            <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-[var(--motion-micro)] ease-out-expo" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </div>

      <ProjectModal
        project={activeProject}
        thumbnail={activeProject ? thumbFor(activeProject.id) : null}
        onClose={closeProject}
      />
    </section>
  );
};

export default Projects;
