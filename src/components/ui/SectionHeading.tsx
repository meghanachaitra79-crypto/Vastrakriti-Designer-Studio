interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  className = '',
}: SectionHeadingProps) {
  const isDark = tone === 'dark';
  const alignClasses = align === 'center' ? 'items-center text-center mx-auto' : '';

  return (
    <div className={`flex flex-col gap-2 ${alignClasses} ${className}`}>
      <span
        className={`font-label text-label-sm uppercase tracking-widest ${
          isDark ? 'text-accent' : 'text-accent-muted'
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`font-headline text-headline-lg-mobile md:text-headline-lg text-balance ${
          isDark ? 'text-on-primary' : 'text-primary'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`font-body text-body-md text-pretty ${
            isDark ? 'text-surface-ivory/90' : 'text-on-surface-variant'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
