import { useMemo, useState } from 'react';
import type { GalleryItem } from '../data/studioData';
import { StudioImage } from './StudioImage';
import { RevealSection } from './ui/RevealSection';
import { SectionHeading } from './ui/SectionHeading';

interface GallerySectionProps {
  galleryItems: GalleryItem[];
  loading: boolean;
  error: string | null;
  onOpenLightbox: (item: GalleryItem, visibleItems: GalleryItem[]) => void;
  onOpenAdmin: () => void;
}

export function GallerySection({
  galleryItems,
  loading,
  error,
  onOpenLightbox,
  onOpenAdmin,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const item of galleryItems) {
      if (item.category) unique.add(item.category);
    }
    return ['All', ...Array.from(unique)];
  }, [galleryItems]);

  const effectiveCategory = categories.includes(activeCategory) ? activeCategory : 'All';

  const filteredItems = useMemo(() => {
    if (effectiveCategory === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === effectiveCategory);
  }, [galleryItems, effectiveCategory]);

  return (
    <section id="gallery" className="bg-surface py-section scroll-mt-20">
      <RevealSection className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
        <SectionHeading
          eyebrow="Studio Portfolio"
          title="Selected Atelier Works"
          description="Filter by craft or silhouette and click any piece to inspect the detailing in full view."
          className="max-w-2xl"
        />

        {error && (
          <div
            role="alert"
            className="p-4 bg-surface-ivory border border-error text-error rounded-sm font-body text-body-md"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="aspect-square bg-surface-ivory border border-outline-variant rounded-sm animate-pulse"
              />
            ))}
          </div>
        ) : galleryItems.length === 0 ? (
          <div className="p-10 bg-surface-ivory border border-outline-variant rounded-sm text-center flex flex-col items-center gap-4">
            <h3 className="font-title text-title-lg text-primary">
              Studio gallery awaiting curated works
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Portfolio photographs are synced live from Cloud Firestore. Sign in as an
              authorised administrator to add or seed gallery pieces.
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
          <>
            <div
              id="gallery-filters"
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter gallery by category"
            >
              {categories.map((category) => {
                const isActive = category === effectiveCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={
                      isActive
                        ? 'px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                        : 'px-4 py-2 bg-surface-ivory text-on-surface-variant hover:text-primary border border-outline-variant rounded-sm font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                    }
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div
              id="gallery-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLightbox(item, filteredItems)}
                  className="group relative text-left bg-surface-ivory border border-outline-variant rounded-sm overflow-hidden aspect-square focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                >
                  <StudioImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom ease-image-zoom"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/40 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-state-change flex flex-col justify-end p-5">
                    <span className="font-label text-label-sm text-accent uppercase tracking-widest">
                      {item.category}
                    </span>
                    <h3 className="font-title text-title-lg text-on-primary mt-1">
                      {item.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </RevealSection>
    </section>
  );
}
