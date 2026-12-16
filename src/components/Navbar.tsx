import { useEffect, useState } from 'react';
import { STUDIO_BRAND } from '../data/studioData';

const NAV_LINKS = [
  { id: 'home', href: '#home', label: 'Home' },
  { id: 'about', href: '#about', label: 'About Us' },
  { id: 'collections', href: '#collections', label: 'Collections' },
  { id: 'services', href: '#services', label: 'Services' },
  { id: 'gallery', href: '#gallery', label: 'Gallery' },
  { id: 'contact', href: '#contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      id="site-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-state-change ease-state-change border-b border-accent/20 ${
        scrolled ? 'bg-primary shadow-sm' : 'bg-primary/90 backdrop-blur-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
        <a
          href="#home"
          onClick={() => setActiveSection('home')}
          className="flex flex-col shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
        >
          <span className="font-display text-title-lg text-on-primary tracking-widest uppercase whitespace-nowrap">
            {STUDIO_BRAND.studioName}
          </span>
          <span className="font-label text-label-sm text-accent tracking-widest uppercase whitespace-nowrap">
            {STUDIO_BRAND.studioSubtitle}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => setActiveSection(link.id)}
                className={`relative py-1 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  isActive ? 'text-accent' : 'text-on-primary hover:text-accent'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-px bg-accent transition-opacity duration-state-change ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-surface text-primary rounded-sm border border-accent hover:bg-surface-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-sm tracking-wider uppercase">
              Book an Appointment
            </span>
          </a>

          <button
            id="mobile-menu-btn"
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm bg-secondary text-on-secondary border border-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden bg-primary border-t border-accent/20 px-6 py-6"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => {
                    setActiveSection(link.id);
                    setMobileOpen(false);
                  }}
                  className={`font-label text-label-lg py-1 transition-colors ${
                    isActive ? 'text-accent' : 'text-on-primary hover:text-accent'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={() => {
                setActiveSection('contact');
                setMobileOpen(false);
              }}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 bg-surface text-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-surface-ivory transition-colors"
            >
              Book an Appointment
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
