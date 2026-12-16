import { onAuthStateChanged, type User } from 'firebase/auth';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  type CollectionCategory,
  type CollectionItem,
  type EnquiryRecord,
  type EnquiryStatus,
  type GalleryItem,
  type ServiceItem,
  type StudioSettings,
} from '../data/studioData';
import { auth, logOut, signInWithGoogle } from '../firebase';
import {
  type AdminSessionStatus,
  ApiClientError,
  createCollectionAdmin,
  createGalleryItemAdmin,
  createServiceAdmin,
  deleteCollectionAdmin,
  deleteEnquiryAdmin,
  deleteGalleryItemAdmin,
  deleteServiceAdmin,
  fetchAllCollectionsAdmin,
  fetchAllGalleryAdmin,
  fetchAllServicesAdmin,
  fetchEnquiriesAdmin,
  seedStudioCatalogAdmin,
  updateCollectionAdmin,
  updateEnquiryStatusAdmin,
  updateGalleryItemAdmin,
  updateServiceAdmin,
  updateStudioSettingsAdmin,
  verifyAdminSession,
} from '../services/studioApi';

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
  currentSettings: StudioSettings;
}

type AdminTab = 'enquiries' | 'services' | 'collections' | 'gallery' | 'settings';

const ENQUIRY_STATUSES: EnquiryStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const STATUS_BADGE_STYLES: Record<EnquiryStatus, string> = {
  Pending: 'bg-surface-container-high text-primary border-outline-variant',
  Confirmed: 'bg-primary text-on-primary border-primary',
  Completed: 'bg-surface-ivory text-primary border-accent',
  Cancelled: 'bg-surface-ivory text-error border-error/40',
};

export function AdminDrawer({ open, onClose, currentSettings }: AdminDrawerProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AdminSessionStatus>({
    authenticated: false,
    isAdmin: false,
  });
  const [verifying, setVerifying] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);

  // Service Form State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcForm, setSvcForm] = useState({
    name: '',
    description: '',
    category: 'Custom Tailoring',
    imageUrl: '',
    isActive: true,
    displayOrder: 0,
  });

  // Collection Form State
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [colForm, setColForm] = useState<{
    name: string;
    description: string;
    category: CollectionCategory;
    imageUrl: string;
    isPublished: boolean;
    displayOrder: number;
  }>({
    name: '',
    description: '',
    category: 'Traditional Collection',
    imageUrl: '',
    isPublished: true,
    displayOrder: 0,
  });

  // Gallery Form State
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galForm, setGalForm] = useState({
    title: '',
    description: '',
    category: '',
    imageUrl: '',
    isPublished: true,
    displayOrder: 0,
  });

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<Omit<StudioSettings, 'id' | 'updatedAt'>>({
    businessEmail: currentSettings.businessEmail,
    weekdayHours: currentSettings.weekdayHours,
    sundayHours: currentSettings.sundayHours,
    homepageHeading: currentSettings.homepageHeading,
    homepageDescription: currentSettings.homepageDescription,
    instagramUrl: currentSettings.instagramUrl,
    whatsappNumber: currentSettings.whatsappNumber,
  });

  // Per-enquiry draft status & notes
  const [enquiryDrafts, setEnquiryDrafts] = useState<
    Record<string, { status: EnquiryStatus; adminNotes: string }>
  >({});

  useEffect(() => {
    setSettingsForm({
      businessEmail: currentSettings.businessEmail,
      weekdayHours: currentSettings.weekdayHours,
      sundayHours: currentSettings.sundayHours,
      homepageHeading: currentSettings.homepageHeading,
      homepageDescription: currentSettings.homepageDescription,
      instagramUrl: currentSettings.instagramUrl,
      whatsappNumber: currentSettings.whatsappNumber,
    });
  }, [currentSettings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [svcList, colList, galList, enqList] = await Promise.all([
        fetchAllServicesAdmin(),
        fetchAllCollectionsAdmin(),
        fetchAllGalleryAdmin(),
        fetchEnquiriesAdmin(),
      ]);
      setServices(svcList);
      setCollections(colList);
      setGallery(galList);
      setEnquiries(enqList);

      const drafts: Record<string, { status: EnquiryStatus; adminNotes: string }> = {};
      for (const enq of enqList) {
        drafts[enq.id] = { status: enq.status, adminNotes: enq.adminNotes || '' };
      }
      setEnquiryDrafts(drafts);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load administrator data.',
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !authReady) return;
    if (!firebaseUser) {
      setSession({ authenticated: false, isAdmin: false });
      return;
    }

    let cancelled = false;
    setVerifying(true);
    verifyAdminSession()
      .then((status) => {
        if (cancelled) return;
        setSession(status);
        if (status.isAdmin) {
          void loadAdminData();
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setSession({ authenticated: true, isAdmin: false, email: firebaseUser.email ?? '' });
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to verify administrator privileges.',
        });
      })
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, authReady, firebaseUser, loadAdminData]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const notifyError = (err: unknown, fallback: string) => {
    const msg =
      err instanceof ApiClientError || err instanceof Error ? err.message : fallback;
    setStatusMessage({ type: 'error', text: msg });
  };

  const handleGoogleSignIn = async () => {
    setStatusMessage(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      notifyError(err, 'Sign-in was cancelled or blocked by the browser.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setStatusMessage(null);
    await logOut();
    setSession({ authenticated: false, isAdmin: false });
  };

  const handleSeedCatalog = async () => {
    setStatusMessage(null);
    setSeeding(true);
    try {
      const result = await seedStudioCatalogAdmin();
      await loadAdminData();
      const total =
        result.created.services +
        result.created.collections +
        result.created.gallery +
        result.created.settings;
      setStatusMessage({
        type: 'success',
        text:
          total > 0
            ? `Initialized Cloud Firestore with ${result.created.services} services, ${result.created.collections} collections, ${result.created.gallery} gallery works, and studio settings. The public website updated automatically.`
            : 'All default Vastrakriti records already exist in Cloud Firestore.',
      });
    } catch (err) {
      notifyError(err, 'Failed to seed initial catalog.');
    } finally {
      setSeeding(false);
    }
  };

  // --- Service Handlers ---
  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    try {
      if (editingServiceId) {
        await updateServiceAdmin(editingServiceId, svcForm);
        setStatusMessage({
          type: 'success',
          text: 'Service updated in Cloud Firestore. Public website synced live.',
        });
      } else {
        await createServiceAdmin(svcForm);
        setStatusMessage({
          type: 'success',
          text: 'Service created in Cloud Firestore. Public website synced live.',
        });
      }
      setEditingServiceId(null);
      setSvcForm({
        name: '',
        description: '',
        category: 'Custom Tailoring',
        imageUrl: '',
        isActive: true,
        displayOrder: services.length + 1,
      });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to save service.');
    }
  };

  const handleDeleteService = async (id: string) => {
    setStatusMessage(null);
    try {
      await deleteServiceAdmin(id);
      if (editingServiceId === id) setEditingServiceId(null);
      setStatusMessage({ type: 'success', text: 'Service deleted from Cloud Firestore.' });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to delete service.');
    }
  };

  // --- Collection Handlers ---
  const handleSaveCollection = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    try {
      if (editingCollectionId) {
        await updateCollectionAdmin(editingCollectionId, colForm);
        setStatusMessage({
          type: 'success',
          text: 'Collection updated in Cloud Firestore. Public website synced live.',
        });
      } else {
        await createCollectionAdmin(colForm);
        setStatusMessage({
          type: 'success',
          text: 'Collection created in Cloud Firestore. Public website synced live.',
        });
      }
      setEditingCollectionId(null);
      setColForm({
        name: '',
        description: '',
        category: 'Traditional Collection',
        imageUrl: '',
        isPublished: true,
        displayOrder: collections.length + 1,
      });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to save collection.');
    }
  };

  const handleDeleteCollection = async (id: string) => {
    setStatusMessage(null);
    try {
      await deleteCollectionAdmin(id);
      if (editingCollectionId === id) setEditingCollectionId(null);
      setStatusMessage({ type: 'success', text: 'Collection deleted from Cloud Firestore.' });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to delete collection.');
    }
  };

  // --- Gallery Handlers ---
  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    try {
      if (editingGalleryId) {
        await updateGalleryItemAdmin(editingGalleryId, galForm);
        setStatusMessage({
          type: 'success',
          text: 'Gallery work updated in Cloud Firestore. Public website synced live.',
        });
      } else {
        await createGalleryItemAdmin(galForm);
        setStatusMessage({
          type: 'success',
          text: 'Gallery work added to Cloud Firestore. Public website synced live.',
        });
      }
      setEditingGalleryId(null);
      setGalForm({
        title: '',
        description: '',
        category: '',
        imageUrl: '',
        isPublished: true,
        displayOrder: gallery.length + 1,
      });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to save gallery work.');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    setStatusMessage(null);
    try {
      await deleteGalleryItemAdmin(id);
      if (editingGalleryId === id) setEditingGalleryId(null);
      setStatusMessage({ type: 'success', text: 'Gallery work deleted from Cloud Firestore.' });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to delete gallery work.');
    }
  };

  // --- Enquiry Handlers ---
  const handleSaveEnquiryStatus = async (id: string) => {
    const draft = enquiryDrafts[id];
    if (!draft) return;
    setStatusMessage(null);
    try {
      await updateEnquiryStatusAdmin(id, draft.status, draft.adminNotes);
      setStatusMessage({ type: 'success', text: 'Enquiry status updated in Cloud Firestore.' });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to update enquiry status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    setStatusMessage(null);
    try {
      await deleteEnquiryAdmin(id);
      setStatusMessage({ type: 'success', text: 'Enquiry deleted from Cloud Firestore.' });
      await loadAdminData();
    } catch (err) {
      notifyError(err, 'Failed to delete enquiry.');
    }
  };

  // --- Settings Handler ---
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    try {
      await updateStudioSettingsAdmin(settingsForm);
      setStatusMessage({
        type: 'success',
        text: 'Website settings saved to Cloud Firestore and synced live.',
      });
    } catch (err) {
      notifyError(err, 'Failed to save website settings.');
    }
  };

  const isEmptyCatalog =
    services.length === 0 && collections.length === 0 && gallery.length === 0;

  return (
    <div
      id="studio-admin-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-primary/80 flex justify-end"
    >
      <div className="bg-surface w-full max-w-4xl h-full overflow-y-auto flex flex-col border-l border-accent/30 shadow-xl">
        {/* Drawer Header */}
        <header className="sticky top-0 z-20 bg-primary text-on-primary px-6 py-5 border-b border-accent/30 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-accent uppercase tracking-widest">
              Authorised Access Only
            </span>
            <h2 id="admin-drawer-title" className="font-headline text-headline-md">
              Vastrakriti Studio Admin Console
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {session.authenticated && (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3.5 py-2 bg-secondary text-on-secondary border border-accent/40 rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-primary transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin console"
              className="w-10 h-10 rounded-full bg-secondary text-on-secondary border border-accent/40 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        <div className="p-6 flex-1 flex flex-col gap-6">
          {statusMessage && (
            <div
              role={statusMessage.type === 'error' ? 'alert' : 'status'}
              className={`p-4 rounded-sm border font-body text-body-md flex items-center justify-between gap-3 ${
                statusMessage.type === 'error'
                  ? 'bg-surface-ivory border-error text-error'
                  : 'bg-surface-ivory border-accent text-primary'
              }`}
            >
              <span>{statusMessage.text}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="font-label text-label-sm uppercase underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Authentication Gate */}
          {!authReady || verifying ? (
            <div className="p-10 bg-surface-ivory border border-outline-variant rounded-sm text-center">
              <p className="font-body text-body-lg text-primary">
                Verifying administrator credentials...
              </p>
            </div>
          ) : !session.authenticated ? (
            <div className="p-8 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col items-start gap-5 max-w-xl">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-lg text-primary">
                  Administrator Sign-In Required
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Sign in with your authorised Google account to manage published services,
                  collections, gallery works, customer enquiries, and studio settings in Cloud
                  Firestore. Public visitors cannot modify catalog content or read private
                  enquiries.
                </p>
              </div>
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg uppercase tracking-wider hover:bg-secondary disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified_user
                </span>
                <span>{signingIn ? 'Signing In...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : !session.isAdmin ? (
            <div className="p-8 bg-surface-ivory border border-error/40 rounded-sm flex flex-col items-start gap-4 max-w-xl">
              <h3 className="font-title text-title-lg text-error">
                Administrator Privileges Required
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                You are currently signed in as{' '}
                <span className="font-medium text-primary">{session.email}</span>, which is not
                listed as an authorised studio administrator. All administrative API endpoints
                and Firestore Security Rules reject writes and enquiry reads from non-admin
                accounts.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <>
              {/* Verified Admin Bar */}
              <div className="p-4 bg-surface-ivory border border-outline-variant rounded-sm flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                    Verified Studio Administrator
                  </span>
                  <span className="font-body text-body-md text-primary font-medium">
                    {session.displayName} ({session.email})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedCatalog}
                    className="px-4 py-2 bg-surface border border-primary text-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-primary hover:text-on-primary disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {seeding
                      ? 'Initializing...'
                      : isEmptyCatalog
                        ? 'Initialize Vastrakriti Catalog in Firestore'
                        : 'Seed Missing Defaults'}
                  </button>
                  <button
                    type="button"
                    disabled={loadingData}
                    onClick={() => void loadAdminData()}
                    className="px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {loadingData ? 'Refreshing...' : 'Refresh'}
                  </button>
                </div>
              </div>

              {/* Admin Tabs */}
              <div
                role="tablist"
                aria-label="Studio administration sections"
                className="flex flex-wrap items-center gap-2 border-b border-outline-variant pb-3"
              >
                {(
                  [
                    { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
                    { id: 'services', label: `Services (${services.length})` },
                    { id: 'collections', label: `Collections (${collections.length})` },
                    { id: 'gallery', label: `Gallery (${gallery.length})` },
                    { id: 'settings', label: 'Studio Settings' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-sm font-label text-label-sm uppercase tracking-wider transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-ivory text-on-surface-variant border border-outline-variant hover:text-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB: ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-title text-title-lg text-primary">
                    Customer Appointment Enquiries
                  </h3>
                  {loadingData ? (
                    <p className="font-body text-body-md text-on-surface-variant">
                      Loading enquiries from Cloud Firestore...
                    </p>
                  ) : enquiries.length === 0 ? (
                    <div className="p-6 bg-surface-ivory border border-outline-variant rounded-sm text-body-md text-on-surface-variant">
                      No customer enquiries have been submitted yet. New enquiries submitted via
                      the public Appointment Enquiry Form will appear here immediately.
                    </div>
                  ) : (
                    enquiries.map((enq) => {
                      const draft = enquiryDrafts[enq.id] || {
                        status: enq.status,
                        adminNotes: enq.adminNotes || '',
                      };
                      return (
                        <article
                          key={enq.id}
                          className="p-5 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col gap-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-title text-title-md text-primary">
                                  {enq.customerName}
                                </h4>
                                <span
                                  className={`px-2.5 py-0.5 text-label-sm font-label uppercase border rounded-sm ${
                                    STATUS_BADGE_STYLES[enq.status]
                                  }`}
                                >
                                  {enq.status}
                                </span>
                              </div>
                              <p className="font-body text-body-md text-on-surface-variant">
                                {enq.requestedService} · Preferred Date:{' '}
                                <span className="tabular-nums font-medium text-primary">
                                  {enq.preferredDate}
                                </span>
                              </p>
                              <p className="font-body text-body-md text-on-surface-variant">
                                {enq.email} · <span className="tabular-nums">{enq.phone}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteEnquiry(enq.id)}
                              className="px-3 py-1.5 bg-surface border border-error/40 text-error rounded-sm font-label text-label-sm uppercase hover:bg-error hover:text-on-primary transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>

                          <p className="p-3 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface">
                            {enq.message}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                            <label className="md:col-span-4 flex flex-col gap-1">
                              <span className="font-label text-label-sm text-primary uppercase">
                                Status
                              </span>
                              <select
                                value={draft.status}
                                onChange={(e) =>
                                  setEnquiryDrafts((prev) => ({
                                    ...prev,
                                    [enq.id]: {
                                      ...draft,
                                      status: e.target.value as EnquiryStatus,
                                    },
                                  }))
                                }
                                className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                              >
                                {ENQUIRY_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="md:col-span-6 flex flex-col gap-1">
                              <span className="font-label text-label-sm text-primary uppercase">
                                Studio Notes
                              </span>
                              <input
                                type="text"
                                maxLength={1000}
                                value={draft.adminNotes}
                                onChange={(e) =>
                                  setEnquiryDrafts((prev) => ({
                                    ...prev,
                                    [enq.id]: { ...draft, adminNotes: e.target.value },
                                  }))
                                }
                                placeholder="Add appointment notes or fitting updates..."
                                className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                              />
                            </label>
                            <div className="md:col-span-2">
                              <button
                                type="button"
                                onClick={() => void handleSaveEnquiryStatus(enq.id)}
                                className="w-full px-4 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB: SERVICES */}
              {activeTab === 'services' && (
                <div className="flex flex-col gap-6">
                  <form
                    onSubmit={handleSaveService}
                    className="p-5 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col gap-4"
                  >
                    <h3 className="font-title text-title-md text-primary">
                      {editingServiceId ? 'Edit Service' : 'Add New Service'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Service Name *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={svcForm.name}
                          onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })}
                          placeholder="e.g. Bridal Blouse Designing"
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Category *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={60}
                          value={svcForm.category}
                          onChange={(e) => setSvcForm({ ...svcForm, category: e.target.value })}
                          placeholder="e.g. Bridal Couture, Handcraft & Art"
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Image URL (https://) *
                      </span>
                      <input
                        type="url"
                        required
                        maxLength={1000}
                        value={svcForm.imageUrl}
                        onChange={(e) => setSvcForm({ ...svcForm, imageUrl: e.target.value })}
                        placeholder="https://..."
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Description *
                      </span>
                      <textarea
                        rows={2}
                        required
                        maxLength={500}
                        value={svcForm.description}
                        onChange={(e) =>
                          setSvcForm({ ...svcForm, description: e.target.value })
                        }
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <label className="inline-flex items-center gap-2 text-body-md text-primary cursor-pointer">
                          <input
                            type="checkbox"
                            checked={svcForm.isActive}
                            onChange={(e) =>
                              setSvcForm({ ...svcForm, isActive: e.target.checked })
                            }
                          />
                          <span>Active (Published on website)</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-body-md text-primary">
                          <span>Display Order:</span>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={svcForm.displayOrder}
                            onChange={(e) =>
                              setSvcForm({
                                ...svcForm,
                                displayOrder: Number(e.target.value) || 0,
                              })
                            }
                            className="w-20 px-2 py-1 bg-surface border border-outline-variant rounded-sm"
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        {editingServiceId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(null);
                              setSvcForm({
                                name: '',
                                description: '',
                                category: 'Custom Tailoring',
                                imageUrl: '',
                                isActive: true,
                                displayOrder: services.length + 1,
                              });
                            }}
                            className="px-4 py-2 bg-surface border border-outline-variant rounded-sm font-label text-label-sm uppercase cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
                        >
                          {editingServiceId ? 'Update Service' : 'Create Service'}
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="flex flex-col gap-3">
                    {services.map((svc) => (
                      <div
                        key={svc.id}
                        className="p-4 bg-surface border border-outline-variant rounded-sm flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={svc.imageUrl}
                            alt={svc.name}
                            className="w-16 h-12 object-cover rounded-sm border border-outline-variant shrink-0"
                          />
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-title text-title-md text-primary">
                                {svc.name}
                              </span>
                              <span className="font-label text-label-sm text-accent-muted uppercase">
                                {svc.category}
                              </span>
                              <span className="text-label-sm font-label uppercase px-2 py-0.5 rounded-sm bg-surface-ivory border border-outline-variant text-on-surface-variant">
                                {svc.isActive ? 'Active' : 'Hidden'} · #{svc.displayOrder}
                              </span>
                            </div>
                            <span className="font-body text-body-md text-on-surface-variant">
                              {svc.description}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(svc.id);
                              setSvcForm({
                                name: svc.name,
                                description: svc.description,
                                category: svc.category,
                                imageUrl: svc.imageUrl,
                                isActive: svc.isActive,
                                displayOrder: svc.displayOrder,
                              });
                            }}
                            className="px-3 py-1.5 bg-surface-ivory border border-outline-variant text-primary rounded-sm font-label text-label-sm uppercase hover:border-primary cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteService(svc.id)}
                            className="px-3 py-1.5 bg-surface-ivory border border-error/40 text-error rounded-sm font-label text-label-sm uppercase hover:bg-error hover:text-on-primary cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: COLLECTIONS */}
              {activeTab === 'collections' && (
                <div className="flex flex-col gap-6">
                  <form
                    onSubmit={handleSaveCollection}
                    className="p-5 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col gap-4"
                  >
                    <h3 className="font-title text-title-md text-primary">
                      {editingCollectionId ? 'Edit Collection' : 'Add New Collection'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Collection Name *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={colForm.name}
                          onChange={(e) => setColForm({ ...colForm, name: e.target.value })}
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Category *
                        </span>
                        <select
                          value={colForm.category}
                          onChange={(e) =>
                            setColForm({
                              ...colForm,
                              category: e.target.value as CollectionCategory,
                            })
                          }
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        >
                          <option value="Traditional Collection">Traditional Collection</option>
                          <option value="Western Collection">Western Collection</option>
                        </select>
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Image URL (https://) *
                      </span>
                      <input
                        type="url"
                        required
                        maxLength={1000}
                        value={colForm.imageUrl}
                        onChange={(e) => setColForm({ ...colForm, imageUrl: e.target.value })}
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Description *
                      </span>
                      <textarea
                        rows={3}
                        required
                        maxLength={1000}
                        value={colForm.description}
                        onChange={(e) => setColForm({ ...colForm, description: e.target.value })}
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <label className="inline-flex items-center gap-2 text-body-md text-primary cursor-pointer">
                          <input
                            type="checkbox"
                            checked={colForm.isPublished}
                            onChange={(e) =>
                              setColForm({ ...colForm, isPublished: e.target.checked })
                            }
                          />
                          <span>Published on website</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-body-md text-primary">
                          <span>Display Order:</span>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={colForm.displayOrder}
                            onChange={(e) =>
                              setColForm({
                                ...colForm,
                                displayOrder: Number(e.target.value) || 0,
                              })
                            }
                            className="w-20 px-2 py-1 bg-surface border border-outline-variant rounded-sm"
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        {editingCollectionId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCollectionId(null);
                              setColForm({
                                name: '',
                                description: '',
                                category: 'Traditional Collection',
                                imageUrl: '',
                                isPublished: true,
                                displayOrder: collections.length + 1,
                              });
                            }}
                            className="px-4 py-2 bg-surface border border-outline-variant rounded-sm font-label text-label-sm uppercase cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
                        >
                          {editingCollectionId ? 'Update Collection' : 'Create Collection'}
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="flex flex-col gap-3">
                    {collections.map((col) => (
                      <div
                        key={col.id}
                        className="p-4 bg-surface border border-outline-variant rounded-sm flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={col.imageUrl}
                            alt={col.name}
                            className="w-12 h-16 object-cover rounded-sm border border-outline-variant shrink-0"
                          />
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-title text-title-md text-primary">
                                {col.name}
                              </span>
                              <span className="text-label-sm font-label uppercase text-accent-muted">
                                {col.category}
                              </span>
                              <span className="text-label-sm font-label uppercase px-2 py-0.5 rounded-sm bg-surface-ivory border border-outline-variant text-on-surface-variant">
                                {col.isPublished ? 'Published' : 'Draft'} · #{col.displayOrder}
                              </span>
                            </div>
                            <span className="font-body text-body-md text-on-surface-variant line-clamp-2">
                              {col.description}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCollectionId(col.id);
                              setColForm({
                                name: col.name,
                                description: col.description,
                                category: col.category,
                                imageUrl: col.imageUrl,
                                isPublished: col.isPublished,
                                displayOrder: col.displayOrder,
                              });
                            }}
                            className="px-3 py-1.5 bg-surface-ivory border border-outline-variant text-primary rounded-sm font-label text-label-sm uppercase hover:border-primary cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteCollection(col.id)}
                            className="px-3 py-1.5 bg-surface-ivory border border-error/40 text-error rounded-sm font-label text-label-sm uppercase hover:bg-error hover:text-on-primary cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: GALLERY */}
              {activeTab === 'gallery' && (
                <div className="flex flex-col gap-6">
                  <form
                    onSubmit={handleSaveGallery}
                    className="p-5 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col gap-4"
                  >
                    <h3 className="font-title text-title-md text-primary">
                      {editingGalleryId ? 'Edit Gallery Work' : 'Add Gallery Work'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Title *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={galForm.title}
                          onChange={(e) => setGalForm({ ...galForm, title: e.target.value })}
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-primary uppercase">
                          Category *
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={60}
                          value={galForm.category}
                          onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}
                          placeholder="e.g. Bridal Blouses, Hand Painting"
                          className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Image URL (https://) *
                      </span>
                      <input
                        type="url"
                        required
                        maxLength={1000}
                        value={galForm.imageUrl}
                        onChange={(e) => setGalForm({ ...galForm, imageUrl: e.target.value })}
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Description *
                      </span>
                      <textarea
                        rows={2}
                        required
                        maxLength={500}
                        value={galForm.description}
                        onChange={(e) =>
                          setGalForm({ ...galForm, description: e.target.value })
                        }
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <label className="inline-flex items-center gap-2 text-body-md text-primary cursor-pointer">
                          <input
                            type="checkbox"
                            checked={galForm.isPublished}
                            onChange={(e) =>
                              setGalForm({ ...galForm, isPublished: e.target.checked })
                            }
                          />
                          <span>Published on website</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-body-md text-primary">
                          <span>Display Order:</span>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={galForm.displayOrder}
                            onChange={(e) =>
                              setGalForm({
                                ...galForm,
                                displayOrder: Number(e.target.value) || 0,
                              })
                            }
                            className="w-20 px-2 py-1 bg-surface border border-outline-variant rounded-sm"
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        {editingGalleryId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGalleryId(null);
                              setGalForm({
                                title: '',
                                description: '',
                                category: '',
                                imageUrl: '',
                                isPublished: true,
                                displayOrder: gallery.length + 1,
                              });
                            }}
                            className="px-4 py-2 bg-surface border border-outline-variant rounded-sm font-label text-label-sm uppercase cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="px-5 py-2 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
                        >
                          {editingGalleryId ? 'Update Work' : 'Add Work'}
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {gallery.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-surface border border-outline-variant rounded-sm flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-14 h-14 object-cover rounded-sm border border-outline-variant shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="font-title text-title-md text-primary truncate">
                              {item.title}
                            </span>
                            <span className="font-label text-label-sm text-accent-muted uppercase">
                              {item.category} · {item.isPublished ? 'Published' : 'Draft'} · #
                              {item.displayOrder}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGalleryId(item.id);
                              setGalForm({
                                title: item.title,
                                description: item.description,
                                category: item.category,
                                imageUrl: item.imageUrl,
                                isPublished: item.isPublished,
                                displayOrder: item.displayOrder,
                              });
                            }}
                            className="px-2.5 py-1.5 bg-surface-ivory border border-outline-variant text-primary rounded-sm font-label text-label-sm uppercase cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteGallery(item.id)}
                            className="px-2.5 py-1.5 bg-surface-ivory border border-error/40 text-error rounded-sm font-label text-label-sm uppercase cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: SETTINGS */}
              {activeTab === 'settings' && (
                <form
                  onSubmit={handleSaveSettings}
                  className="p-5 bg-surface-ivory border border-outline-variant rounded-sm flex flex-col gap-4"
                >
                  <h3 className="font-title text-title-md text-primary">
                    Studio Website Settings (Firestore `settings/studio`)
                  </h3>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-primary uppercase">
                      Homepage Heading *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={settingsForm.homepageHeading}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, homepageHeading: e.target.value })
                      }
                      className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-primary uppercase">
                      Homepage Description *
                    </span>
                    <textarea
                      rows={3}
                      required
                      maxLength={400}
                      value={settingsForm.homepageDescription}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          homepageDescription: e.target.value,
                        })
                      }
                      className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Business Email *
                      </span>
                      <input
                        type="email"
                        required
                        maxLength={150}
                        value={settingsForm.businessEmail}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, businessEmail: e.target.value })
                        }
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        WhatsApp / Studio Number *
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={25}
                        value={settingsForm.whatsappNumber}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                        }
                        placeholder="+91 95136 65669"
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Weekday Hours (Mon–Sat) *
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={settingsForm.weekdayHours}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, weekdayHours: e.target.value })
                        }
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Sunday Hours *
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={settingsForm.sundayHours}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, sundayHours: e.target.value })
                        }
                        className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-primary uppercase">
                      Instagram URL (https://) *
                    </span>
                    <input
                      type="url"
                      required
                      maxLength={200}
                      value={settingsForm.instagramUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                      }
                      placeholder="https://www.instagram.com/vastrakriti/"
                      className="px-3 py-2 bg-surface border border-outline-variant rounded-sm text-body-md"
                    />
                  </label>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
                    >
                      Save Website Settings
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
