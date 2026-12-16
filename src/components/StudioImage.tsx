import { useState } from 'react';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function StudioImage({ src, alt, className = '' }: StudioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-ivory via-surface-container to-surface-container-high text-primary p-6 text-center ${className}`}
      >
        <span className="font-display text-title-md tracking-widest uppercase text-primary/80">
          Vastrakriti
        </span>
        <span className="mt-1 font-body text-body-md text-on-surface-variant max-w-xs line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
