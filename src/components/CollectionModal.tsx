import { useEffect } from 'react';
import { CollectionItem } from '../data/studioData';
import { StudioImage } from './StudioImage';

interface CollectionModalProps {
  collection: CollectionItem | null;
  onClose: () => void;
  onEnquire: (serviceName: string) => void;
}

export function CollectionModal({
  collection,
  onClose,
  onEnquire,
}: CollectionModalProps) {
  useEffect(() => {
    if (!collection) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collection, onClose]);

  if (!collection) return null;

  return (
    <div
      id="collection-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-collection-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-primary/80 flex items-center justify-center p-6"
    >
      <div className="bg-surface border border-outline-variant rounded-sm max-w-2xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="bg-surface-ivory h-64 md:h-full">
          <StudioImage
            src={collection.imageUrl}
            alt={collection.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span
                id="modal-collection-cat"
                className="font-label text-label-sm text-accent-muted uppercase tracking-wider"
              >
                {collection.category}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-surface-ivory text-primary flex items-center justify-center hover:bg-surface-container transition-colors cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <h3
              id="modal-collection-title"
              className="font-headline text-headline-md text-primary"
            >
              {collection.name}
            </h3>
            <p
              id="modal-collection-desc"
              className="font-body text-body-md text-on-surface-variant"
            >
              {collection.description}
            </p>
          </div>
          <button
            id="modal-enquire-btn"
            type="button"
            onClick={() => {
              onClose();
              onEnquire(collection.name);
            }}
            className="w-full py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
          >
            Enquire About This Collection
          </button>
        </div>
      </div>
    </div>
  );
}
