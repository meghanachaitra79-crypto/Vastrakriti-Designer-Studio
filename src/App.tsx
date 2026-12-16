import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDrawer } from './components/AdminDrawer';
import { CollectionModal } from './components/CollectionModal';
import { CollectionsSection } from './components/CollectionsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { LightboxModal } from './components/LightboxModal';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { ParallaxDivider } from './components/ui/ParallaxDivider';
import {
  type CollectionItem,
  DEFAULT_STUDIO_SETTINGS,
  type GalleryItem,
  type ServiceItem,
  STATIC_EDITORIAL_MEDIA,
  type StudioSettings,
} from './data/studioData';
import {
  subscribePublishedCollections,
  subscribePublishedGallery,
  subscribePublishedServices,
  subscribeStudioSettings,
} from './services/firestoreLive';
import {
  fetchPublishedCollections,
  fetchPublishedGallery,
  fetchPublishedServices,
  fetchStudioSettings,
} from './services/studioApi';

export default function App() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_STUDIO_SETTINGS);

  const [servicesLoading, setServicesLoading] = useState(true);
  const [collectionsLoading, setCollectionsLoading] = useState(true);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const [servicesError, setServicesError] = useState<string | null>(null);
  const [collectionsError, setCollectionsError] = useState<string | null>(null);
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const [selectedService, setSelectedService] = useState('');
  const [activeCollection, setActiveCollection] = useState<CollectionItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem | null;
    items: GalleryItem[];
  }>({ item: null, items: [] });

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const loadedViaRestRef = useRef({
    services: false,
    collections: false,
    gallery: false,
  });

  // Fast REST hydration + Live Cloud Firestore subscriptions
  useEffect(() => {
    let mounted = true;

    void fetchPublishedServices()
      .then((items) => {
        if (!mounted) return;
        loadedViaRestRef.current.services = true;
        setServices(items);
        setServicesError(null);
        setServicesLoading(false);
      })
      .catch(() => {
        // Live listener below remains active and reports if unavailable
      });

    void fetchPublishedCollections()
      .then((items) => {
        if (!mounted) return;
        loadedViaRestRef.current.collections = true;
        setCollections(items);
        setCollectionsError(null);
        setCollectionsLoading(false);
      })
      .catch(() => {
        // Live listener below remains active and reports if unavailable
      });

    void fetchPublishedGallery()
      .then((items) => {
        if (!mounted) return;
        loadedViaRestRef.current.gallery = true;
        setGalleryItems(items);
        setGalleryError(null);
        setGalleryLoading(false);
      })
      .catch(() => {
        // Live listener below remains active and reports if unavailable
      });

    void fetchStudioSettings()
      .then((liveSettings) => {
        if (mounted && liveSettings) {
          setSettings(liveSettings);
        }
      })
      .catch(() => {
        // Retain default studio settings gracefully
      });

    const unsubServices = subscribePublishedServices(
      (items) => {
        setServices(items);
        setServicesError(null);
        setServicesLoading(false);
      },
      (msg) => {
        if (!loadedViaRestRef.current.services) {
          setServicesError(msg);
        }
        setServicesLoading(false);
      }
    );

    const unsubCollections = subscribePublishedCollections(
      (items) => {
        setCollections(items);
        setCollectionsError(null);
        setCollectionsLoading(false);
      },
      (msg) => {
        if (!loadedViaRestRef.current.collections) {
          setCollectionsError(msg);
        }
        setCollectionsLoading(false);
      }
    );

    const unsubGallery = subscribePublishedGallery(
      (items) => {
        setGalleryItems(items);
        setGalleryError(null);
        setGalleryLoading(false);
      },
      (msg) => {
        if (!loadedViaRestRef.current.gallery) {
          setGalleryError(msg);
        }
        setGalleryLoading(false);
      }
    );

    const unsubSettings = subscribeStudioSettings(
      (liveSettings) => {
        if (liveSettings) {
          setSettings(liveSettings);
        }
      },
      () => {
        // Retain default studio settings gracefully if settings document isn't created yet
      }
    );

    return () => {
      mounted = false;
      unsubServices();
      unsubCollections();
      unsubGallery();
      unsubSettings();
    };
  }, []);

  const handleEnquire = useCallback(
    (serviceName: string) => {
      const match = services.find(
        (svc) => svc.name.toLowerCase() === serviceName.toLowerCase()
      );
      setSelectedService(match ? match.name : serviceName);

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
      window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 350);
    },
    [services]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <Navbar />

      <main className="flex-1">
        <HeroSection settings={settings} />
        <AboutSection />
        <CollectionsSection
          collections={collections}
          loading={collectionsLoading}
          error={collectionsError}
          onSelectCollection={setActiveCollection}
          onEnquire={handleEnquire}
          onOpenAdmin={() => setAdminOpen(true)}
        />
        <ServicesSection
          services={services}
          loading={servicesLoading}
          error={servicesError}
          onEnquire={handleEnquire}
          onOpenAdmin={() => setAdminOpen(true)}
        />
        <ParallaxDivider
          imageUrl={STATIC_EDITORIAL_MEDIA.parallaxEmbroidery}
          eyebrow="Artisanal Couture"
          headline="Every Stitch Tells a Personal Story."
          description="From bridal zardosi blouses to reimagined heirloom silk sarees, each silhouette is individually drafted and finished by hand in our studio."
          ctaLabel="Schedule a Private Fitting"
          ctaHref="#contact"
        />
        <GallerySection
          galleryItems={galleryItems}
          loading={galleryLoading}
          error={galleryError}
          onOpenLightbox={(item, visibleItems) =>
            setLightboxState({ item, items: visibleItems })
          }
          onOpenAdmin={() => setAdminOpen(true)}
        />
        <ContactSection
          settings={settings}
          services={services}
          selectedService={selectedService}
          onServiceChange={setSelectedService}
          nameInputRef={nameInputRef}
        />
      </main>

      <Footer
        settings={settings}
        services={services}
        onEnquire={handleEnquire}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <CollectionModal
        collection={activeCollection}
        onClose={() => setActiveCollection(null)}
        onEnquire={handleEnquire}
      />

      <LightboxModal
        item={lightboxState.item}
        items={lightboxState.items}
        onSelect={(item) => setLightboxState((prev) => ({ ...prev, item }))}
        onClose={() => setLightboxState({ item: null, items: [] })}
      />

      <AdminDrawer
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        currentSettings={settings}
      />
    </div>
  );
}
