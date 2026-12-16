import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  type Timestamp,
  where,
} from 'firebase/firestore';
import type {
  CollectionItem,
  GalleryItem,
  ServiceItem,
  StudioSettings,
} from '../data/studioData';
import { db, handleFirestoreError, OperationType } from '../firebase';

function formatTimestamp(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as Timestamp).toDate().toISOString();
  }
  return undefined;
}

function sortByDisplayOrder<T extends { displayOrder?: number; createdAt?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  });
}

function reportListenerError(
  error: unknown,
  op: OperationType,
  path: string,
  onError: (msg: string) => void
) {
  try {
    handleFirestoreError(error, op, path);
  } catch {
    const rawMsg = error instanceof Error ? error.message : 'Unable to sync live studio data.';
    if (rawMsg.includes('Quota exceeded')) {
      onError('Database quota exceeded. Daily limits reset at midnight Pacific.');
    } else {
      onError(`Unable to load ${path} from Cloud Firestore right now. Please refresh or try again.`);
    }
  }
}

export function subscribePublishedServices(
  onData: (items: ServiceItem[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'services';
  const q = query(collection(db, path), where('isActive', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ServiceItem[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          name: String(raw.name ?? ''),
          description: String(raw.description ?? ''),
          category: String(raw.category ?? 'Custom Tailoring'),
          imageUrl: String(raw.imageUrl ?? ''),
          isActive: Boolean(raw.isActive),
          displayOrder: Number(raw.displayOrder ?? 0),
          createdAt: formatTimestamp(raw.createdAt),
          updatedAt: formatTimestamp(raw.updatedAt),
        };
      });
      onData(sortByDisplayOrder(items));
    },
    (err) => reportListenerError(err, OperationType.LIST, path, onError)
  );
}

export function subscribePublishedCollections(
  onData: (items: CollectionItem[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'collections';
  const q = query(collection(db, path), where('isPublished', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CollectionItem[] = snapshot.docs.map((d) => {
        const raw = d.data();
        const cat =
          raw.category === 'Western Collection'
            ? 'Western Collection'
            : 'Traditional Collection';
        return {
          id: d.id,
          name: String(raw.name ?? ''),
          description: String(raw.description ?? ''),
          category: cat,
          imageUrl: String(raw.imageUrl ?? ''),
          isPublished: Boolean(raw.isPublished),
          displayOrder: Number(raw.displayOrder ?? 0),
          createdAt: formatTimestamp(raw.createdAt),
          updatedAt: formatTimestamp(raw.updatedAt),
        };
      });
      onData(sortByDisplayOrder(items));
    },
    (err) => reportListenerError(err, OperationType.LIST, path, onError)
  );
}

export function subscribePublishedGallery(
  onData: (items: GalleryItem[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'gallery';
  const q = query(collection(db, path), where('isPublished', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GalleryItem[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          title: String(raw.title ?? ''),
          description: String(raw.description ?? ''),
          category: String(raw.category ?? ''),
          imageUrl: String(raw.imageUrl ?? ''),
          isPublished: Boolean(raw.isPublished),
          displayOrder: Number(raw.displayOrder ?? 0),
          createdAt: formatTimestamp(raw.createdAt),
          updatedAt: formatTimestamp(raw.updatedAt),
        };
      });
      onData(sortByDisplayOrder(items));
    },
    (err) => reportListenerError(err, OperationType.LIST, path, onError)
  );
}

export function subscribeStudioSettings(
  onData: (settings: StudioSettings | null) => void,
  onError: (message: string) => void
): () => void {
  const path = 'settings/studio';
  const ref = doc(db, 'settings', 'studio');
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const raw = snapshot.data();
      onData({
        id: snapshot.id,
        businessEmail: String(raw.businessEmail ?? ''),
        weekdayHours: String(raw.weekdayHours ?? ''),
        sundayHours: String(raw.sundayHours ?? ''),
        homepageHeading: String(raw.homepageHeading ?? ''),
        homepageDescription: String(raw.homepageDescription ?? ''),
        instagramUrl: String(raw.instagramUrl ?? ''),
        whatsappNumber: String(raw.whatsappNumber ?? ''),
        updatedAt: formatTimestamp(raw.updatedAt),
      });
    },
    (err) => reportListenerError(err, OperationType.GET, path, onError)
  );
}
