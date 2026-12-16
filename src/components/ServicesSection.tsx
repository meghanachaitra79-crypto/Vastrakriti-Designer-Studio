import type { ServiceItem } from '../data/studioData';
import { StudioImage } from './StudioImage';
import { RevealSection } from './ui/RevealSection';
import { SectionHeading } from './ui/SectionHeading';

interface ServicesSectionProps {
  services: ServiceItem[];
  loading: boolean;
  error: string | null;
  onEnquire: (serviceName: string) => void;
  onOpenAdmin: () => void;
}

export function ServicesSection({
  services,
  loading,
  error,
  onEnquire,
  onOpenAdmin,
}: ServicesSectionProps) {
  return (
    <section id="services" className="bg-surface-ivory py-section scroll-mt-20">
      <RevealSection className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <SectionHeading
          eyebrow="Bespoke Atelier"
          title="Customisation Services"
          description="Every garment is crafted from scratch or reimagined with artisanal handwork, precision tailoring, and personal studio consultations."
          className="max-w-2xl"
        />

        {error && (
          <div
            role="alert"
            className="p-4 bg-surface border border-error text-error rounded-sm font-body text-body-md"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-surface border border-outline-variant rounded-sm overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-surface-container-high" />
                <div className="p-6 flex flex-col gap-3">
                  <div className="h-6 w-44 bg-surface-container-high rounded-sm" />
                  <div className="h-4 w-full bg-surface-container-high rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="p-10 bg-surface border border-outline-variant rounded-sm text-center flex flex-col items-center gap-4">
            <h3 className="font-title text-title-lg text-primary">
              No published services yet
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Customisation services are synced live from Cloud Firestore. Sign in as a studio
              administrator to initialize or add your bespoke services.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
            >
              Open Studio Admin
            </button>
          </div>
        ) : (
          <div
            id="services-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
          >
            {services.map((svc) => (
              <article
                key={svc.id}
                className="bg-surface border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between hover:border-accent transition-colors duration-state-change h-full"
              >
                <div className="flex flex-col">
                  <div className="overflow-hidden aspect-[4/3] bg-surface-container">
                    <StudioImage
                      src={svc.imageUrl}
                      alt={svc.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-image-zoom ease-image-zoom"
                    />
                  </div>
                  <div className="p-6 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                      {svc.category}
                    </span>
                    <h3 className="font-title text-title-lg text-primary">{svc.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {svc.description}
                    </p>
                  </div>
                </div>
                <footer className="px-6 py-4 border-t border-outline-variant flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onEnquire(svc.name)}
                    className="px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                  >
                    Enquire Now
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </RevealSection>
    </section>
  );
}
