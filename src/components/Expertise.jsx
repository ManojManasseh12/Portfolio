import { expertise } from '../data/portfolioData';
import Icon from './Icons';
import SectionHeader from './SectionHeader';
import Spotlight from './Spotlight';

const CreatorCard = ({ category, index }) => (
  <div 
    data-aos="fade-up"
    data-aos-delay={index * 100}
    className="relative overflow-hidden bg-white/5 border border-white/10 rounded-3xl p-4 md:p-8 hover:scale-[1.02] hover:border-brand-500/30 hover:shadow-[0_20px_50px_rgba(82,222,197,0.12)] transition-all duration-500 group flex flex-col justify-between"
  >
    <Spotlight />
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4 md:mb-6">
        <span className="inline-flex items-center justify-center p-2.5 md:p-3 bg-white/5 rounded-2xl text-brand group-hover:bg-brand/10 group-hover:scale-110 transition-all duration-300">
          <Icon name={category.icon} className="w-6 h-6 md:w-7 md:h-7" />
        </span>
        <span className="text-white/65 text-xs font-mono font-bold tracking-widest uppercase py-1 px-2 border border-white/10 rounded-full">
          {category.stats}
        </span>
      </div>
      <h3 className="text-white text-xl md:text-2xl font-black mb-2 md:mb-3 tracking-tight group-hover:text-brand transition-colors">
        {category.title}
      </h3>
      <p className="text-white/70 text-sm md:text-base leading-relaxed mb-0 md:mb-6 font-medium">
        {category.description}
      </p>
    </div>

  </div>
);

const Expertise = () => {
  return (
    <section id="expertise" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <SectionHeader
          eyebrow={expertise.badge}
          title={expertise.heading}
          description={expertise.description}
          className="mb-8 md:mb-16"
        />

        {/* Expertise Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-7">
          {expertise.categories.map((category, index) => (
            <CreatorCard key={category.title} category={category} index={index} />
          ))}
        </div>

        </div>
    </section>
  );
};

export default Expertise;
