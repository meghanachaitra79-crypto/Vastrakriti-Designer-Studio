import fs from 'fs';
import path from 'path';

export interface FirebaseRtdbConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

let cachedConfig: FirebaseRtdbConfig | null = null;

export function getFirebaseRtdbConfig(): FirebaseRtdbConfig {
  if (cachedConfig) return cachedConfig;
  const configPath = path.resolve(process.cwd(), 'firebase-rtdb-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as FirebaseRtdbConfig;
  if (!parsed.projectId || !parsed.databaseURL || !parsed.apiKey) {
    throw new Error('Invalid firebase-rtdb-config.json configuration.');
  }
  cachedConfig = {
    ...parsed,
    databaseURL: parsed.databaseURL.replace(/\/+$/, ''),
  };
  return cachedConfig;
}

export class RtdbApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'RTDB_ERROR') {
    super(message);
    this.name = 'RtdbApiError';
    this.status = status;
    this.code = code;
  }
}

function buildNodeUrl(nodePath: string, authToken?: string): string {
  const { databaseURL } = getFirebaseRtdbConfig();
  const cleanPath = nodePath.replace(/^\/+|\/+$/g, '');
  const base = `${databaseURL}/${cleanPath}.json`;
  if (authToken) {
    return `${base}?auth=${encodeURIComponent(authToken)}`;
  }
  return base;
}

async function parseRtdbError(res: Response): Promise<RtdbApiError> {
  let detail = `Realtime Database request failed with status ${res.status}`;
  try {
    const body = (await res.json()) as { error?: string };
    if (typeof body?.error === 'string') {
      detail = body.error;
    }
  } catch {
    // Ignore non-JSON bodies
  }

  if (detail.toLowerCase().includes('permission denied') || res.status === 403) {
    return new RtdbApiError(
      'Permission denied by Firebase Realtime Database rules. Please publish database.rules.json in your Firebase Console.',
      403,
      'PERMISSION_DENIED'
    );
  }
  if (res.status === 401 || detail.toLowerCase().includes('auth token')) {
    return new RtdbApiError(
      'Authentication failed against Firebase Realtime Database. Please sign in again.',
      401,
      'UNAUTHENTICATED'
    );
  }
  if (res.status === 404) {
    return new RtdbApiError('Requested record not found.', 404, 'NOT_FOUND');
  }
  return new RtdbApiError(detail, res.status >= 400 ? res.status : 500, 'RTDB_ERROR');
}

function normalizeTimestamp(val: unknown): string | undefined {
  if (typeof val === 'number') {
    return new Date(val).toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return undefined;
}

function hydrateRecord<T>(id: string, raw: Record<string, unknown>): T & { id: string } {
  const hydrated: Record<string, unknown> = { ...raw, id };
  if ('createdAt' in hydrated) {
    hydrated.createdAt = normalizeTimestamp(hydrated.createdAt);
  }
  if ('updatedAt' in hydrated) {
    hydrated.updatedAt = normalizeTimestamp(hydrated.updatedAt);
  }
  return hydrated as T & { id: string };
}

export async function listCollection<T>(
  collectionName: string,
  options: {
    publishedOnly?: boolean;
    authToken?: string;
  } = {}
): Promise<Array<T & { id: string }>> {
  const { publishedOnly = false, authToken } = options;
  const url = buildNodeUrl(collectionName, authToken);
  const res = await fetch(url, { method: 'GET' });

  if (!res.ok) {
    throw await parseRtdbError(res);
  }

  const data = (await res.json()) as Record<string, Record<string, unknown>> | null;
  if (!data || typeof data !== 'object') {
    return [];
  }

  const items: Array<T & { id: string }> = [];
  for (const [id, value] of Object.entries(data)) {
    if (!value || typeof value !== 'object') continue;
    const record = hydrateRecord<T & { published?: boolean }>(id, value);
    if (publishedOnly && record.published !== true) {
      continue;
    }
    items.push(record);
  }
  return items;
}

export async function getRecord<T>(
  collectionName: string,
  id: string,
  authToken?: string
): Promise<(T & { id: string }) | null> {
  const url = buildNodeUrl(`${collectionName}/${encodeURIComponent(id)}`, authToken);
  const res = await fetch(url, { method: 'GET' });

  if (!res.ok) {
    throw await parseRtdbError(res);
  }

  const data = (await res.json()) as Record<string, unknown> | null;
  if (!data || typeof data !== 'object') {
    return null;
  }
  return hydrateRecord<T>(id, data);
}

export async function createRecord<T>(
  collectionName: string,
  id: string,
  fields: Record<string, unknown>,
  options: {
    authToken?: string;
    includeCreatedAt?: boolean;
  } = {}
): Promise<T & { id: string }> {
  const { authToken, includeCreatedAt = true } = options;
  const payload: Record<string, unknown> = {
    ...fields,
    updatedAt: { '.sv': 'timestamp' },
  };
  if (includeCreatedAt) {
    payload.createdAt = { '.sv': 'timestamp' };
  }

  const url = buildNodeUrl(`${collectionName}/${encodeURIComponent(id)}`, authToken);
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw await parseRtdbError(res);
  }

  const saved = (await res.json()) as Record<string, unknown>;
  return hydrateRecord<T>(id, saved);
}

export async function updateRecord<T>(
  collectionName: string,
  id: string,
  fields: Record<string, unknown>,
  authToken: string
): Promise<T & { id: string }> {
  const existing = await getRecord<T>(collectionName, id, authToken);
  if (!existing) {
    throw new RtdbApiError('Requested record not found.', 404, 'NOT_FOUND');
  }

  const payload: Record<string, unknown> = {
    ...fields,
    updatedAt: { '.sv': 'timestamp' },
  };

  const url = buildNodeUrl(`${collectionName}/${encodeURIComponent(id)}`, authToken);
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw await parseRtdbError(res);
  }

  const updated = await getRecord<T>(collectionName, id, authToken);
  if (!updated) {
    throw new RtdbApiError('Updated record could not be retrieved.', 404, 'NOT_FOUND');
  }
  return updated;
}

export async function deleteRecord(
  collectionName: string,
  id: string,
  authToken: string
): Promise<void> {
  const url = buildNodeUrl(`${collectionName}/${encodeURIComponent(id)}`, authToken);
  const res = await fetch(url, { method: 'DELETE' });

  if (!res.ok) {
    throw await parseRtdbError(res);
  }
}
