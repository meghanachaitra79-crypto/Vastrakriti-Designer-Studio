import { STUDIO_BRAND, type StudioSettings } from '../data/studioData';

interface HeroSectionProps {
  settings: StudioSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center hero-parallax pt-20"
    >
      <div className="absolute inset-0 bg-primary/65" aria-hidden="true" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 w-full">
        <div className="max-w-2xl flex flex-col gap-6">
          <div className="inline-flex items-center gap-3">
            <span className="w-8 h-px bg-accent" aria-hidden="true" />
            <span className="font-label text-label-sm text-accent uppercase tracking-widest">
              {STUDIO_BRAND.heroEyebrow}
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
            {settings.homepageHeading}
          </h1>

          <p className="font-body text-body-lg text-surface-ivory max-w-prose text-pretty">
            {settings.homepageDescription}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#collections"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-surface text-primary rounded-sm border border-surface hover:bg-surface-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change ease-state-change whitespace-nowrap"
            >
              <span className="font-label text-label-lg tracking-wider uppercase">
                Explore Our Collections
              </span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-primary/70 text-on-primary rounded-sm border border-accent hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change ease-state-change whitespace-nowrap"
            >
              <span className="font-label text-label-lg tracking-wider uppercase">
                Book Your Design
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
