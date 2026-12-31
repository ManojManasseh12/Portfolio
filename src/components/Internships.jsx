import { useRef, useState } from 'react';
import { internshipsList } from '../data/portfolioData';
import ExperienceProgressLine from './ExperienceProgressLine';
import SectionHeader from './SectionHeader';
import Spotlight from './Spotlight';

const InternshipCard = ({ intern, index }) => {
  const [expanded, setExpanded] = useState(false);
  const highlightsId = `experience-highlights-${index}`;
  const hiddenCount = Math.max(0, intern.skills.length - 2);

  return (
    <div
      data-aos="fade-up"
      data-aos-delay={index * 150}
      className="group relative h-full flex flex-col justify-between rounded-3xl p-[1px] transition-all duration-500 bg-gradient-to-b from-white/15 via-white/10 to-white/10 hover:from-brand-500/60 hover:via-brand-500/30 hover:to-brand-500/20 hover:shadow-[0_25px_60px_-15px_rgba(82,222,197,0.14)]"
    >
      {/* Timeline node aligned with the mobile rail */}
      <span
        aria-hidden="true"
        className="lg:hidden pointer-events-none absolute -left-[17px] top-6 z-10 flex h-3 w-3 items-center justify-center rounded-full border-2 border-brand bg-navy shadow-[0_0_10px_rgba(82,222,197,0.45)]"
      >
        <span className="h-1 w-1 rounded-full bg-brand" />
      </span>

      <div className="relative h-full flex flex-col justify-between rounded-3xl p-4 md:p-8 bg-surface-deep/95 transition-all duration-500 group-hover:bg-surface-hover">
        <Spotlight />

        {/* Header Info */}
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-white/10 md:mb-5 md:pb-4">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-brand/25 bg-brand/10 px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-brand-100">
              <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_rgba(82,222,197,0.75)]" />
              {intern.duration}
            </span>
            <span className={`shrink-0 text-[11px] font-black tracking-widest uppercase py-1 px-3 rounded-full border transition-colors ${
              intern.type === 'Experience'
                ? 'bg-brand-500/20 text-brand-300 border-brand-500/40 shadow-[0_0_15px_rgba(82,222,197,0.12)]'
                : 'bg-white/10 text-white/80 border-white/15'
            }`}>
              {intern.type || 'Internship'}
            </span>
          </div>

          {/* Role & Organization */}
          <div className="lg:min-h-[6rem] mb-3 md:mb-5">
            <h3 className="text-white text-xl md:text-2xl font-black mb-1 md:mb-2 tracking-tight group-hover:text-brand-400 transition-colors">
              {intern.role}
            </h3>
            <p className="text-white/65 text-xs font-bold tracking-wider uppercase">
              {intern.organization}
            </p>
          </div>

          {/* Bullet Points — mobile shows the first two; desktop keeps the fixed 3-line slots */}
          <div id={highlightsId} className="space-y-2 md:mb-6 md:space-y-2.5">
            {intern.skills.map((skill, i) => (
              <div
                key={i}
                className={`${i >= 2 && !expanded ? 'hidden md:flex' : 'flex'} items-start gap-2.5 text-sm text-white/70 leading-relaxed group-hover:text-white/90 transition-colors md:min-h-[50px] md:gap-3`}
              >
                <span className="text-brand font-black mt-0.5 text-xs shrink-0 select-none">▸</span>
                <span>{skill}</span>
              </div>
            ))}
          </div>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls={highlightsId}
              className="mb-3 mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-300 transition-colors hover:text-brand md:hidden"
            >
              {expanded ? 'Show fewer' : `Show ${hiddenCount} more highlight${hiddenCount === 1 ? '' : 's'}`}
              <svg
                className={`h-4 w-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 9l6 6 6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* Technologies Footer */}
        <div className="relative z-10 pt-3 border-t border-white/10 mt-auto md:pt-4">
          <h4 className="text-xs text-white/65 font-bold uppercase tracking-wider mb-2 md:mb-3">Technologies</h4>
          <div className="flex flex-wrap gap-2 content-start md:min-h-[3.75rem]">
            {intern.tech.map((t) => (
              <span
                key={t}
                className="px-3 py-1 text-xs font-mono font-bold text-white/70 bg-white/5 rounded-full border border-white/10 group-hover:border-brand-500/30 group-hover:text-white group-hover:bg-brand-500/10 transition-all duration-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

const Internships = () => {
  const gridRef = useRef(null);

  return (
    <section id="experience" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      
      <div className="max-w-6xl mx-auto relative z-20">
        
        {/* Header */}
        <SectionHeader
          eyebrow="Career Milestones"
          title="Work Experience"
          description="Hands-on roles across generative AI, React.js frontend engineering, cloud, networking and embedded systems."
          align="center"
          className="mb-8 md:mb-16"
        />

        {/* Internship Cards Grid */}
        <div className="relative">
          <div
            ref={gridRef}
            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-7 items-stretch lg:auto-rows-[1fr]"
          >
            {internshipsList.map((intern, index) => (
              <InternshipCard key={intern.organization} intern={intern} index={index} />
            ))}
          </div>
          <ExperienceProgressLine targetRef={gridRef} />
        </div>

      </div>
    </section>
  );
};

export default Internships;
