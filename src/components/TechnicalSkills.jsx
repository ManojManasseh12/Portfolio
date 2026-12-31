import { technicalSkills } from '../data/portfolioData';
import SectionHeader from './SectionHeader';
import Spotlight from './Spotlight';

const SkillChip = ({ name }) => (
  <span className="px-2.5 py-1 text-xs md:px-3 md:py-1.5 md:text-sm font-bold text-white/80 bg-white/5 rounded-full border border-white/10 hover:bg-brand-500/20 hover:border-brand-500/30 hover:text-brand-200 transition-all duration-300 cursor-default">
    {name}
  </span>
);

const SkillCard = ({ category, index, total }) => {
  const isLast = index === total - 1;
  const lgRemainder = total % 3;
  const mdRemainder = total % 2;
  const lastSpanClass = isLast
    ? `${mdRemainder === 1 ? 'md:col-span-2' : 'md:col-span-1'} ${
        lgRemainder === 1 ? 'lg:col-span-3' : lgRemainder === 2 ? 'lg:col-span-2' : 'lg:col-span-1'
      }`
    : '';

  return (
    <div 
      data-aos="fade-up"
      data-aos-delay={index * 100}
      className={`h-full flex flex-col relative overflow-hidden bg-white/5 border border-white/10 rounded-2xl p-4 md:p-6 hover:scale-[1.02] hover:border-brand-500/30 hover:shadow-[0_20px_50px_rgba(82,222,197,0.08)] transition-all duration-500 group ${lastSpanClass}`}
    >
      <Spotlight />
      <div className="relative z-10 flex items-center justify-between mb-3 pb-2.5 border-b border-white/10 md:mb-5 md:pb-3">
        <h3 className="text-white text-base md:text-lg font-black tracking-tight uppercase group-hover:text-brand-400 transition-colors">
          {category.title}
        </h3>
        <span className="text-xs font-mono text-white/50 font-bold tracking-wider">
          0{index + 1}
        </span>
      </div>
      <div className="relative z-10 flex flex-wrap gap-1.5 content-start flex-1 md:gap-2">
        {category.skills.map((skill) => (
          <SkillChip key={skill.name} name={skill.name} />
        ))}
      </div>
    </div>
  );
};

const TechnicalSkills = () => {
  return (
    <section id="skills" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <SectionHeader
          eyebrow="Technical Stack"
          title="My Skillset"
          description="A snapshot of the frameworks, tools and technologies I work with."
          align="center"
          className="mb-8 md:mb-16"
        />

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-7 items-stretch">
          {technicalSkills.categories.map((category, index) => (
            <SkillCard
              key={category.title}
              category={category}
              index={index}
              total={technicalSkills.categories.length}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default TechnicalSkills;
