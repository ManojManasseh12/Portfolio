import { personalInfo, socialLinks } from '../data/portfolioData';
import { scrollToTop } from '../utils/scroll';

const Footer = ({ onOpenPalette }) => {
  const shortcutLabel =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
      ? '⌘K'
      : 'Ctrl K';

  return (
    <footer className="relative bg-navy text-white overflow-hidden border-t border-white/10 font-sans">
      {/* Subtle ambient glow */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[200px] bg-brand-600/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-10 pb-8 relative z-10">
        {/* Compact Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-white/10">

          {/* Brand & Location */}
          <div>
            <a href="#" onClick={(e) => { e.preventDefault(); scrollToTop(); }} className="inline-block text-2xl font-black tracking-tight text-white mb-3 group">
              {personalInfo.name}<span className="text-brand-500 group-hover:scale-125 inline-block transition-transform duration-[var(--motion-micro)] ease-out-expo">.</span>
            </a>
            <p className="text-white/65 text-sm leading-relaxed max-w-xs font-medium mb-4">
              Software Developer & AI Engineer in Chennai, building React.js applications, REST API integrations and AI-powered tools.
            </p>
            <span className="text-xs font-mono text-white/60 tracking-wider">
              ▸ Chennai, Tamil Nadu, India
            </span>
          </div>

          {/* Direct Contact */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-[0.2em] text-white/60 mb-4 font-bold">
              Direct Contact
            </h4>
            <a
              href={`mailto:${personalInfo.emails.primary}`}
              className="text-sm sm:text-base font-bold text-white hover:text-brand transition-colors underline underline-offset-4 decoration-white/15 hover:decoration-brand break-all block mb-4"
            >
              {personalInfo.emails.primary}
            </a>
            {personalInfo.phone && (
              <p className="text-sm text-white/65 font-medium">{personalInfo.phone}</p>
            )}
          </div>

          {/* Socials */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-[0.2em] text-white/60 mb-4 font-bold">
              Connect
            </h4>
            <div className="flex items-center gap-3">
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:border-white/25 text-white/70 hover:text-white text-xs font-bold transition-all duration-[var(--motion-standard)] ease-out-expo hover:scale-105 active:scale-95"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
                GitHub
              </a>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:border-white/25 text-white/70 hover:text-white text-xs font-bold transition-all duration-[var(--motion-standard)] ease-out-expo hover:scale-105 active:scale-95"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
                LinkedIn
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-6 text-xs text-white/60 font-medium">
          <p>
            © {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </p>

          <p className="text-white/55 text-[11px]">
            Built with <span className="text-brand/80">React</span> & <span className="text-white/65">Tailwind CSS</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={onOpenPalette}
              data-command-palette-trigger=""
              aria-haspopup="dialog"
              className="flex items-center gap-2 text-white/65 hover:text-white font-semibold transition-all duration-[var(--motion-standard)] ease-out-expo active:scale-95 cursor-pointer group"
            >
              <svg className="w-3.5 h-3.5 text-brand-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
              </svg>
              <span>Quick search</span>
              <kbd className="hidden sm:inline rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white/65 group-hover:text-white">
                {shortcutLabel}
              </kbd>
            </button>

            <button
              onClick={scrollToTop}
              className="flex items-center gap-2 text-white/65 hover:text-white font-semibold transition-all duration-[var(--motion-standard)] ease-out-expo active:scale-95 group cursor-pointer"
            >
              <span>Back to top</span>
              <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 group-hover:bg-brand group-hover:border-brand group-hover:text-navy flex items-center justify-center transition-all duration-300 group-hover:-translate-y-1 text-[10px]">
                ↑
              </span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
