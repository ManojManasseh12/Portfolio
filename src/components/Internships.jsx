import { useRef } from 'react';
import { internshipsList } from '../data/portfolioData';
import ExperienceProgressLine from './ExperienceProgressLine';
import SectionHeader from './SectionHeader';

const InternshipCard = ({ intern, index }) => (
  <div 
    data-aos="fade-up"
    data-aos-delay={index * 150}
    className="group relative h-full flex flex-col justify-between rounded-3xl p-[1px] transition-all duration-500 bg-gradient-to-b from-white/15 via-white/10 to-white/10 hover:from-brand-500/60 hover:via-brand-500/30 hover:to-brand-500/20 hover:shadow-[0_25px_60px_-15px_rgba(82,222,197,0.14)]"
  >
    <div className="relative h-full flex flex-col justify-between rounded-3xl p-6 md:p-8 bg-surface-deep/95 backdrop-blur-xl transition-all duration-500 group-hover:bg-surface-hover">
      
      {/* Header Info */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-white/10">
          <span className="font-mono text-xs font-bold text-white/65 tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand shadow-[0_0_8px_rgba(82,222,197,0.75)]" />
            {intern.duration}
          </span>
          <span className={`text-[11px] font-black tracking-widest uppercase py-1 px-3 rounded-full border transition-colors ${
            intern.type === 'Experience' 
              ? 'bg-brand-500/20 text-brand-300 border-brand-500/40 shadow-[0_0_15px_rgba(82,222,197,0.12)]' 
              : 'bg-white/10 text-white/80 border-white/15'
          }`}>
            {intern.type || 'Internship'}
          </span>
        </div>

        {/* Role & Organization */}
        <div className="lg:min-h-[6rem] mb-5">
          <h3 className="text-white text-2xl font-black mb-2 tracking-tight group-hover:text-brand-400 transition-colors">
            {intern.role}
          </h3>
          <p className="text-white/65 text-xs font-bold tracking-wider uppercase">
            {intern.organization}
          </p>
        </div>

        {/* Bullet Points — fixed 3-line slots so every point sits on the same level */}
        <div className="space-y-2.5 mb-6">
          {intern.skills.map((skill, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-white/70 leading-relaxed group-hover:text-white/90 transition-colors min-h-[50px]">
              <span className="text-brand font-black mt-0.5 text-xs shrink-0 select-none">▸</span>
              <span>{skill}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Technologies Footer */}
      <div className="pt-4 border-t border-white/10 mt-auto">
        <h4 className="text-xs text-white/65 font-bold uppercase tracking-wider mb-3">Technologies</h4>
        <div className="flex flex-wrap gap-2 min-h-[3.75rem] content-start">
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

const Internships = () => {
  const gridRef = useRef(null);

  return (
    <section id="experience" className="bg-navy pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:80px_80px]">
      
      {/* Background ambient red glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-brand-600/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-20">
        
        {/* Header */}
        <SectionHeader
          eyebrow="Career Milestones"
          title="Work Experience"
          description="Hands-on roles across generative AI, React.js frontend engineering, cloud, networking and embedded systems."
          align="center"
          className="mb-12 md:mb-16"
        />

        {/* Internship Cards Grid */}
        <div className="relative">
          <div
            ref={gridRef}
            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-7 items-stretch lg:auto-rows-[1fr]"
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
