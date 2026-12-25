const SectionHeader = ({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
  titleClassName = '',
  descriptionClassName = '',
  aos = 'fade-up',
  aosDelay,
}) => {
  const centered = align === 'center';
  const aosProps = aos
    ? {
        'data-aos': aos,
        ...(aosDelay !== undefined ? { 'data-aos-delay': aosDelay } : {}),
      }
    : {};

  return (
    <div {...aosProps} className={`${centered ? 'text-center' : 'text-left'} ${className}`}>
      {eyebrow && (
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/65 shadow-sm backdrop-blur-sm mb-6 md:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          {eyebrow}
        </div>
      )}

      <h2
        className={`section-heading ${centered ? 'section-heading--center' : ''} text-4xl font-black leading-[1.1] tracking-tight text-white text-balance md:text-5xl lg:text-6xl ${
          centered ? 'mx-auto' : ''
        } ${titleClassName}`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-5 text-base font-medium leading-relaxed text-white/65 md:text-lg ${
            centered ? 'mx-auto' : ''
          } ${descriptionClassName || 'max-w-2xl'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
