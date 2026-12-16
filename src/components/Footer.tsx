import {
  extractInstagramHandle,
  formatTelHref,
  STUDIO_BRAND,
  type ServiceItem,
  type StudioSettings,
} from '../data/studioData';

interface FooterProps {
  settings: StudioSettings;
  services: ServiceItem[];
  onEnquire: (serviceName: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ settings, services, onEnquire, onOpenAdmin }: FooterProps) {
  const featuredServices =
    services.length > 0
      ? services.slice(0, 5).map((s) => s.name)
      : [
          'Bridal Blouse Designing',
          'Hand Painting',
          'Saree Customisation',
          'Indo-Western Wear',
          'Wedding Packages',
        ];

  return (
    <footer className="bg-primary text-on-primary border-t border-accent/30">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col">
            <span className="font-display text-title-lg tracking-widest uppercase">
              {STUDIO_BRAND.studioName}
            </span>
            <span className="font-label text-label-sm text-accent tracking-widest uppercase">
              {STUDIO_BRAND.studioSubtitle}
            </span>
          </div>
          <p className="font-body text-body-md text-surface-ivory/90 max-w-prose">
            Traditional Indian craftsmanship blended with contemporary couture. Crafting
            personalised bridal, festive, and everyday designer wear.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-label text-label-sm text-accent uppercase tracking-widest">
            Quick Links
          </span>
          <nav aria-label="Footer navigation" className="flex flex-col gap-2">
            <a
              href="#home"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              Home
            </a>
            <a
              href="#about"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              About Us
            </a>
            <a
              href="#collections"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              Collections
            </a>
            <a
              href="#services"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              Services
            </a>
            <a
              href="#gallery"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              Gallery
            </a>
            <a
              href="#contact"
              className="font-body text-body-md text-surface-ivory hover:text-accent transition-colors"
            >
              Contact
            </a>
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-label text-label-sm text-accent uppercase tracking-widest">
            Signature Services
          </span>
          <ul className="flex flex-col gap-2 font-body text-body-md text-surface-ivory">
            {featuredServices.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onEnquire(name)}
                  className="hover:text-accent transition-colors text-left cursor-pointer"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <span className="font-label text-label-sm text-accent uppercase tracking-widest">
            Studio Contact
          </span>
          <p className="font-body text-body-md text-surface-ivory">
            <a
              href={`mailto:${settings.businessEmail}`}
              className="hover:text-accent underline underline-offset-4 break-all"
            >
              {settings.businessEmail}
            </a>
          </p>
          <p className="font-body text-body-md text-surface-ivory tabular-nums">
            <a
              href={formatTelHref(settings.whatsappNumber)}
              className="hover:text-accent underline underline-offset-4"
            >
              {settings.whatsappNumber}
            </a>
          </p>
          <div className="font-body text-body-md text-surface-ivory/90 flex flex-col gap-1">
            <span>Mon – Sat: {settings.weekdayHours}</span>
            <span>Sunday: {settings.sundayHours}</span>
          </div>
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-accent hover:text-on-primary font-label text-label-sm uppercase tracking-wider pt-2"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              photo_camera
            </span>
            <span>Instagram ({extractInstagramHandle(settings.instagramUrl)})</span>
          </a>
        </div>
      </div>

      <div className="border-t border-accent/20">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-md text-surface-ivory/80">
          <span>
            © 2026 {STUDIO_BRAND.studioName} {STUDIO_BRAND.studioSubtitle}. All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            <span>Crafted with attention to detail.</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-label text-label-sm text-accent hover:text-on-primary uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
            >
              Studio Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
