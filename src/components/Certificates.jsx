import { certificates } from '../data/portfolioData';
import Icon from './Icons';
import SectionHeader from './SectionHeader';

const CertificateCard = ({ cert, aosDelay }) => (
  <div
    data-aos="zoom-in"
    data-aos-delay={aosDelay}
    className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:border-brand/30 hover:bg-white/[0.07] hover:scale-[1.02] hover:shadow-[0_15px_40px_rgba(0,0,0,0.25)] transition-all duration-300 cursor-default group"
  >
    <div className="flex items-start gap-4">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-brand group-hover:scale-110 transition-transform duration-300">
        <Icon name={cert.icon} className="w-5 h-5" />
      </span>
      <div>
        <h3 className="text-white font-bold text-sm md:text-base leading-tight mb-1 group-hover:text-white transition-colors">
          {cert.name}
        </h3>
        <p className="text-white/65 text-xs font-semibold uppercase tracking-wider">
          {cert.issuer}
        </p>
      </div>
    </div>
  </div>
);

const Certificates = () => {
  return (
    <section id="certifications" className="section-backdrop pt-20 pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto relative z-20">
        {/* Header */}
        <SectionHeader
          eyebrow="Certifications & Training"
          title="Certifications"
          description="Certifications and training that back up my hands-on experience."
          align="center"
          className="mb-12 md:mb-16"
        />

        {/* Certificate Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 mb-10">
          {certificates.featured.map((cert, index) => (
            <CertificateCard
              key={cert.name}
              cert={cert}
              aosDelay={String((index + 1) * 100)}
            />
          ))}
        </div>

        {certificates.viewAllUrl && (
          <div data-aos="fade-up" data-aos-delay="700" className="flex justify-center">
            <a
              href={certificates.viewAllUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-white text-black font-bold text-base hover:bg-gray-100 hover:scale-105 active:scale-95 hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all duration-[var(--motion-standard)] ease-out-expo group"
            >
              <svg className="w-5 h-5 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View All Certificates
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        )}
      </div>

      {/* Decorative stars (matching About section) */}
      <div className="absolute top-16 left-6 md:left-16 text-brand-300 opacity-20">
        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z" /></svg>
      </div>
      <div className="absolute bottom-20 right-8 md:right-24 text-brand-300 opacity-20">
        <svg className="w-14 h-14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z" /></svg>
      </div>
    </section>
  );
};

export default Certificates;
