import { useEffect } from 'react';
import { GalleryItem } from '../data/studioData';
import { StudioImage } from './StudioImage';

interface LightboxModalProps {
  item: GalleryItem | null;
  items: GalleryItem[];
  onSelect: (item: GalleryItem) => void;
  onClose: () => void;
}

export function LightboxModal({
  item,
  items,
  onSelect,
  onClose,
}: LightboxModalProps) {
  const currentIndex = item ? items.findIndex((i) => i.title === item.title) : -1;
  const hasMultiple = items.length > 1;

  const handlePrev = () => {
    if (!hasMultiple || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
  };

  const handleNext = () => {
    if (!hasMultiple || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelect(items[nextIdx]);
  };

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!item) return null;

  return (
    <div
      id="lightbox-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-primary/95 flex items-center justify-center p-6"
    >
      <div className="max-w-4xl w-full flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 text-on-primary">
          <div className="flex flex-col">
            <span
              id="lightbox-category"
              className="font-label text-label-sm text-accent uppercase tracking-widest"
            >
              {item.category}
            </span>
            <h3 id="lightbox-title" className="font-headline text-headline-md">
              {item.title}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous piece"
                  className="w-10 h-10 rounded-full bg-secondary text-on-secondary border border-accent/40 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next piece"
                  className="w-10 h-10 rounded-full bg-secondary text-on-secondary border border-accent/40 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="w-10 h-10 rounded-full bg-secondary text-on-secondary border border-accent/40 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        <div className="bg-surface p-2 rounded-sm">
          <StudioImage
            src={item.imageUrl}
            alt={item.title}
            className="w-full max-h-[70vh] object-contain mx-auto"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <p id="lightbox-desc" className="font-body text-body-md text-surface-ivory">
            {item.description}
          </p>
          {hasMultiple && currentIndex >= 0 && (
            <span className="font-label text-label-sm text-accent tabular-nums shrink-0">
              {currentIndex + 1} / {items.length}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
