import {
  ABOUT_HIGHLIGHTS,
  STATIC_EDITORIAL_MEDIA,
  STUDIO_BRAND,
} from '../data/studioData';
import { StudioImage } from './StudioImage';
import { RevealSection } from './ui/RevealSection';
import { SectionHeading } from './ui/SectionHeading';

export function AboutSection() {
  return (
    <section id="about" className="bg-surface-ivory py-section scroll-mt-20">
      <RevealSection className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <div className="relative p-3 bg-surface border border-outline-variant rounded-sm">
            <StudioImage
              src={STATIC_EDITORIAL_MEDIA.aboutCraft}
              alt="Artisan hand-embroidering gold zari on deep navy silk at Vastrakriti Designer Studio"
              className="w-full aspect-[3/4] object-cover rounded-sm"
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <SectionHeading
            eyebrow={STUDIO_BRAND.aboutEyebrow}
            title={STUDIO_BRAND.aboutHeadline}
          />

          <div className="flex flex-col gap-4 max-w-prose">
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              {STUDIO_BRAND.aboutParagraph1}
            </p>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              {STUDIO_BRAND.aboutParagraph2}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-outline-variant">
            {ABOUT_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="p-4 bg-surface border border-outline-variant rounded-sm flex flex-col gap-1"
              >
                <span
                  className={
                    item.isHeadline
                      ? 'font-headline text-headline-md text-primary tabular-nums'
                      : 'font-title text-title-lg text-primary'
                  }
                >
                  {item.value}
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
