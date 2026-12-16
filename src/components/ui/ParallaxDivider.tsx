import { RevealSection } from './RevealSection';

interface ParallaxDividerProps {
  imageUrl: string;
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export function ParallaxDivider({
  imageUrl,
  eyebrow,
  headline,
  description,
  ctaLabel,
  ctaHref,
}: ParallaxDividerProps) {
  return (
    <section
      aria-label={eyebrow}
      className="relative py-24 md:py-28 parallax-surface overflow-hidden"
      style={{ backgroundImage: `url('${imageUrl}')` }}
    >
      <div className="absolute inset-0 bg-primary/75" aria-hidden="true" />
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <RevealSection className="flex flex-col items-center gap-5">
          <div className="inline-flex items-center gap-3">
            <span className="w-8 h-px bg-accent" aria-hidden="true" />
            <span className="font-label text-label-sm text-accent uppercase tracking-widest">
              {eyebrow}
            </span>
            <span className="w-8 h-px bg-accent" aria-hidden="true" />
          </div>
          <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-primary text-balance">
            {headline}
          </h2>
          <p className="font-body text-body-lg text-surface-ivory/90 max-w-2xl text-pretty">
            {description}
          </p>
          <a
            href={ctaHref}
            className="mt-2 inline-flex items-center justify-center px-7 py-3.5 bg-surface text-primary rounded-sm border border-accent hover:bg-surface-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change ease-state-change whitespace-nowrap"
          >
            <span className="font-label text-label-lg tracking-wider uppercase">
              {ctaLabel}
            </span>
          </a>
        </RevealSection>
      </div>
    </section>
  );
}
