import { useMemo, useState } from 'react';
import type { CollectionItem } from '../data/studioData';
import { StudioImage } from './StudioImage';
import { RevealSection } from './ui/RevealSection';
import { SectionHeading } from './ui/SectionHeading';

interface CollectionsSectionProps {
  collections: CollectionItem[];
  loading: boolean;
  error: string | null;
  onSelectCollection: (item: CollectionItem) => void;
  onEnquire: (serviceName: string) => void;
  onOpenAdmin: () => void;
}

export function CollectionsSection({
  collections,
  loading,
  error,
  onSelectCollection,
  onEnquire,
  onOpenAdmin,
}: CollectionsSectionProps) {
  const [activeTab, setActiveTab] = useState<'traditional' | 'western'>('traditional');

  const traditionalItems = useMemo(
    () => collections.filter((c) => c.category === 'Traditional Collection'),
    [collections]
  );

  const westernItems = useMemo(
    () => collections.filter((c) => c.category === 'Western Collection'),
    [collections]
  );

  const visibleItems = activeTab === 'traditional' ? traditionalItems : westernItems;

  return (
    <section id="collections" className="bg-surface py-section scroll-mt-20">
      <RevealSection className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant pb-6">
          <SectionHeading
            eyebrow="Curated Lookbooks"
            title="Signature Collections"
            description="Explore our Traditional and Western couture packages, each tailored to your measurements, occasion, and personal aesthetic."
            className="max-w-xl"
          />

          <div
            role="tablist"
            aria-label="Collection categories"
            className="flex items-center gap-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'traditional'}
              onClick={() => setActiveTab('traditional')}
              className={`pb-2 border-b-2 font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'traditional'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-primary'
              }`}
            >
              Traditional Collection
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'western'}
              onClick={() => setActiveTab('western')}
              className={`pb-2 border-b-2 font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'western'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-primary'
              }`}
            >
              Western Collection
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-4 bg-surface-ivory border border-error text-error rounded-sm font-body text-body-md"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-surface-ivory border border-outline-variant rounded-sm overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-surface-container-high" />
                <div className="p-6 flex flex-col gap-3">
                  <div className="h-3 w-28 bg-surface-container-high rounded-sm" />
                  <div className="h-6 w-48 bg-surface-container-high rounded-sm" />
                  <div className="h-4 w-full bg-surface-container-high rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-10 bg-surface-ivory border border-outline-variant rounded-sm text-center flex flex-col items-center gap-4">
            <h3 className="font-title text-title-lg text-primary">
              No published {activeTab === 'traditional' ? 'Traditional' : 'Western'} collections yet
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Collections are synced live from Cloud Firestore. Authorised studio
              administrators can publish lookbooks or initialize the Vastrakriti catalog.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
            >
              Open Studio Admin
            </button>
          </div>
        ) : activeTab === 'traditional' ? (
          <div
            id="collection-panel-traditional"
            role="tabpanel"
            className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch"
          >
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="bg-surface border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between hover:border-accent transition-colors duration-state-change h-full"
              >
                <div className="flex flex-col">
                  <div className="overflow-hidden aspect-[3/4] bg-surface-ivory">
                    <StudioImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-image-zoom ease-image-zoom"
                    />
                  </div>
                  <div className="p-6 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="font-title text-title-lg text-primary">{item.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>
                <footer className="px-6 py-4 border-t border-outline-variant flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCollection(item)}
                    className="font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    View More
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnquire(item.name)}
                    className="px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                  >
                    Enquire Now
                  </button>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div
            id="collection-panel-western"
            role="tabpanel"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="bg-surface border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between hover:border-accent transition-colors duration-state-change h-full"
              >
                <div className="flex flex-col">
                  <div className="overflow-hidden aspect-[3/4] bg-surface-ivory">
                    <StudioImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-image-zoom ease-image-zoom"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="font-title text-title-lg text-primary">{item.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>
                <footer className="px-5 py-4 border-t border-outline-variant flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCollection(item)}
                    className="font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    View More
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnquire(item.name)}
                    className="px-3.5 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                  >
                    Enquire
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
