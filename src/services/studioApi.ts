import { getCurrentIdToken } from '../firebase';
import type {
  CollectionItem,
  EnquiryInput,
  EnquiryRecord,
  EnquiryStatus,
  GalleryItem,
  ServiceItem,
  StudioSettings,
} from '../data/studioData';

export class ApiClientError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    requireAuth?: boolean;
  } = {}
): Promise<T> {
  const { method = 'GET', body, requireAuth = false } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requireAuth) {
    const token = await getCurrentIdToken();
    if (!token) {
      throw new ApiClientError('Please sign in to perform this action.', 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response fallback
  }

  if (!res.ok) {
    const msg =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    const code = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiClientError(msg, res.status, code);
  }

  return data as T;
}

// -----------------------------------------------------------------------------
// Public Read & Enquiry Submission APIs
// -----------------------------------------------------------------------------

export async function fetchPublishedServices(): Promise<ServiceItem[]> {
  const data = await apiRequest<{ items: ServiceItem[] }>('/api/services');
  return data.items;
}

export async function fetchPublishedCollections(): Promise<CollectionItem[]> {
  const data = await apiRequest<{ items: CollectionItem[] }>('/api/collections');
  return data.items;
}

export async function fetchPublishedGallery(): Promise<GalleryItem[]> {
  const data = await apiRequest<{ items: GalleryItem[] }>('/api/gallery');
  return data.items;
}

export async function fetchStudioSettings(): Promise<StudioSettings | null> {
  const data = await apiRequest<{ settings: StudioSettings | null }>('/api/settings');
  return data.settings;
}

export async function submitCustomerEnquiry(payload: EnquiryInput): Promise<{
  id: string;
  customerName: string;
  requestedService: string;
  preferredDate: string;
  status: string;
}> {
  const data = await apiRequest<{
    enquiry: {
      id: string;
      customerName: string;
      requestedService: string;
      preferredDate: string;
      status: string;
    };
  }>('/api/enquiries', {
    method: 'POST',
    body: payload,
  });
  return data.enquiry;
}

// -----------------------------------------------------------------------------
// Authorised Administrator APIs (Server-Side Token & RBAC Verified)
// -----------------------------------------------------------------------------

export interface AdminSessionStatus {
  authenticated: boolean;
  isAdmin: boolean;
  email?: string;
  displayName?: string;
  uid?: string;
}

export async function verifyAdminSession(): Promise<AdminSessionStatus> {
  const token = await getCurrentIdToken(true);
  if (!token) {
    return { authenticated: false, isAdmin: false };
  }
  return apiRequest<AdminSessionStatus>('/api/auth/me', { requireAuth: true });
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  const data = await apiRequest<{ items: ServiceItem[] }>('/api/services?includeAll=true', {
    requireAuth: true,
  });
  return data.items;
}

export async function createServiceAdmin(
  payload: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ServiceItem> {
  const data = await apiRequest<{ item: ServiceItem }>('/api/services', {
    method: 'POST',
    body: payload,
    requireAuth: true,
  });
  return data.item;
}

export async function updateServiceAdmin(
  id: string,
  payload: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ServiceItem> {
  const data = await apiRequest<{ item: ServiceItem }>(
    `/api/services/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: payload,
      requireAuth: true,
    }
  );
  return data.item;
}

export async function deleteServiceAdmin(id: string): Promise<void> {
  await apiRequest(`/api/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    requireAuth: true,
  });
}

export async function fetchAllCollectionsAdmin(): Promise<CollectionItem[]> {
  const data = await apiRequest<{ items: CollectionItem[] }>(
    '/api/collections?includeAll=true',
    { requireAuth: true }
  );
  return data.items;
}

export async function createCollectionAdmin(
  payload: Omit<CollectionItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CollectionItem> {
  const data = await apiRequest<{ item: CollectionItem }>('/api/collections', {
    method: 'POST',
    body: payload,
    requireAuth: true,
  });
  return data.item;
}

export async function updateCollectionAdmin(
  id: string,
  payload: Omit<CollectionItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CollectionItem> {
  const data = await apiRequest<{ item: CollectionItem }>(
    `/api/collections/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: payload,
      requireAuth: true,
    }
  );
  return data.item;
}

export async function deleteCollectionAdmin(id: string): Promise<void> {
  await apiRequest(`/api/collections/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    requireAuth: true,
  });
}

export async function fetchAllGalleryAdmin(): Promise<GalleryItem[]> {
  const data = await apiRequest<{ items: GalleryItem[] }>('/api/gallery?includeAll=true', {
    requireAuth: true,
  });
  return data.items;
}

export async function createGalleryItemAdmin(
  payload: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<GalleryItem> {
  const data = await apiRequest<{ item: GalleryItem }>('/api/gallery', {
    method: 'POST',
    body: payload,
    requireAuth: true,
  });
  return data.item;
}

export async function updateGalleryItemAdmin(
  id: string,
  payload: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<GalleryItem> {
  const data = await apiRequest<{ item: GalleryItem }>(
    `/api/gallery/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: payload,
      requireAuth: true,
    }
  );
  return data.item;
}

export async function deleteGalleryItemAdmin(id: string): Promise<void> {
  await apiRequest(`/api/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    requireAuth: true,
  });
}

export async function fetchEnquiriesAdmin(): Promise<EnquiryRecord[]> {
  const data = await apiRequest<{ items: EnquiryRecord[] }>('/api/enquiries', {
    requireAuth: true,
  });
  return data.items;
}

export async function updateEnquiryStatusAdmin(
  id: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<EnquiryRecord> {
  const data = await apiRequest<{ item: EnquiryRecord }>(
    `/api/enquiries/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: { status, adminNotes },
      requireAuth: true,
    }
  );
  return data.item;
}

export async function deleteEnquiryAdmin(id: string): Promise<void> {
  await apiRequest(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    requireAuth: true,
  });
}

export async function updateStudioSettingsAdmin(
  payload: Omit<StudioSettings, 'id' | 'updatedAt'>
): Promise<StudioSettings> {
  const data = await apiRequest<{ settings: StudioSettings }>('/api/settings', {
    method: 'PUT',
    body: payload,
    requireAuth: true,
  });
  return data.settings;
}

export async function seedStudioCatalogAdmin(): Promise<{
  seeded: boolean;
  created: { settings: number; services: number; collections: number; gallery: number };
}> {
  return apiRequest('/api/admin/seed', {
    method: 'POST',
    requireAuth: true,
  });
}
