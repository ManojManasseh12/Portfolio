import { education } from '../data/portfolioData';
import SectionHeader from './SectionHeader';
import CountUp from './CountUp';

const Education = () => {
  return (
    <section id="education" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto relative z-20">
        <SectionHeader
          eyebrow="Academic Foundation"
          title="Education"
          description="Academic foundation and achievements that shaped my engineering journey."
          align="center"
          className="mb-12 md:mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-7">
          <div data-aos="fade-up" className="bg-white/5 border border-white/10 rounded-3xl p-8 transition-colors duration-300 hover:border-brand/30 hover:bg-white/[0.07]">
            <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-3">Degree</p>
            <h3 className="text-white text-2xl font-black mb-2">{education.degree}</h3>
            <p className="text-brand-100 font-semibold mb-4">{education.institution}</p>
            <div className="text-white/90 text-sm space-y-2">
              <p><span className="font-semibold">Score:</span> <CountUp value={education.score} /></p>
              <p><span className="font-semibold">Graduation:</span> {education.graduation}</p>
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="150" className="bg-white/5 border border-white/10 rounded-3xl p-8 transition-colors duration-300 hover:border-brand/30 hover:bg-white/[0.07]">
            <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-3">Languages</p>
            <ul className="text-white/90 text-sm font-medium space-y-3 list-disc pl-5">
              {education.languages.map((lang) => (
                <li key={lang}>{lang}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
