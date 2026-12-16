import fs from 'fs';
import path from 'path';

export interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;

export function getFirebaseConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const configPath = path.resolve(process.cwd(), 'firebase-rtdb-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as Partial<FirebaseAppletConfig>;
  if (!parsed.projectId || !parsed.apiKey) {
    throw new Error('Invalid firebase-rtdb-config.json configuration.');
  }
  cachedConfig = {
    projectId: parsed.projectId,
    apiKey: parsed.apiKey,
    authDomain: parsed.authDomain || `${parsed.projectId}.firebaseapp.com`,
    firestoreDatabaseId: parsed.firestoreDatabaseId || '(default)',
  };
  return cachedConfig;
}

type FirestoreFieldValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null };

interface FirestoreRestDoc {
  name?: string;
  fields?: Record<string, FirestoreFieldValue>;
  createTime?: string;
  updateTime?: string;
}

export class FirestoreApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'FIRESTORE_ERROR') {
    super(message);
    this.name = 'FirestoreApiError';
    this.status = status;
    this.code = code;
  }
}

function getBaseDocumentsUrl(): string {
  const { projectId, firestoreDatabaseId } = getFirebaseConfig();
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents`;
}

function getDocumentResourceName(collectionId: string, docId: string): string {
  const { projectId, firestoreDatabaseId } = getFirebaseConfig();
  return `projects/${projectId}/databases/${firestoreDatabaseId}/documents/${collectionId}/${docId}`;
}

function encodeValue(val: unknown): FirestoreFieldValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  throw new FirestoreApiError(`Unsupported Firestore value type: ${typeof val}`, 400, 'INVALID_VALUE');
}

function decodeValue(val: FirestoreFieldValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  return undefined;
}

function encodeFields(obj: Record<string, unknown>): Record<string, FirestoreFieldValue> {
  const fields: Record<string, FirestoreFieldValue> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      fields[key] = encodeValue(value);
    }
  }
  return fields;
}

function decodeDocument<T>(doc: FirestoreRestDoc): T & { id: string } {
  const id = doc.name ? doc.name.split('/').pop() || '' : '';
  const data: Record<string, unknown> = { id };
  if (doc.fields) {
    for (const [key, fieldVal] of Object.entries(doc.fields)) {
      data[key] = decodeValue(fieldVal);
    }
  }
  return data as T & { id: string };
}

function buildHeaders(bearerToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  return headers;
}

async function parseErrorResponse(res: Response): Promise<FirestoreApiError> {
  let detail = `Firestore request failed with status ${res.status}`;
  let code = 'FIRESTORE_ERROR';
  try {
    const raw = (await res.json()) as
      | { error?: { message?: string; status?: string } }
      | Array<{ error?: { message?: string; status?: string } }>;
    const body = Array.isArray(raw) ? raw[0] : raw;
    if (body?.error?.message) {
      detail = body.error.message;
    }
    if (body?.error?.status) {
      code = body.error.status;
    }
  } catch {
    // Fallback to HTTP status message
  }

  if (res.status === 429 || detail.includes('Quota exceeded')) {
    return new FirestoreApiError(
      'Database quota exceeded. Daily limits reset at midnight Pacific.',
      429,
      'RESOURCE_EXHAUSTED'
    );
  }
  if (res.status === 403 || code === 'PERMISSION_DENIED') {
    return new FirestoreApiError('Permission denied for this operation.', 403, 'PERMISSION_DENIED');
  }
  if (detail.includes('does not exist for project')) {
    return new FirestoreApiError(
      'Cloud Firestore is not created yet in your vastrakriti-designer-studio project. Open Firebase Console → Build → Firestore Database → Create database.',
      503,
      'DATABASE_NOT_CREATED'
    );
  }
  if (res.status === 404 || code === 'NOT_FOUND') {
    return new FirestoreApiError('Requested record not found.', 404, 'NOT_FOUND');
  }
  if (res.status === 409 || code === 'ALREADY_EXISTS' || code === 'FAILED_PRECONDITION') {
    return new FirestoreApiError('Document state conflict or record already exists.', 409, code);
  }
  return new FirestoreApiError(detail, res.status >= 400 ? res.status : 500, code);
}

export async function queryCollection<T>(
  collectionId: string,
  options: {
    publishedOnly?: boolean;
    publishedField?: 'isActive' | 'isPublished';
    limit?: number;
    bearerToken?: string;
  } = {}
): Promise<Array<T & { id: string }>> {
  const {
    publishedOnly = false,
    publishedField = 'isPublished',
    limit = 100,
    bearerToken,
  } = options;
  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId }],
    limit,
  };

  if (publishedOnly) {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: publishedField },
        op: 'EQUAL',
        value: { booleanValue: true },
      },
    };
  }

  const url = `${getBaseDocumentsUrl()}:runQuery`;
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(bearerToken),
    body: JSON.stringify({ structuredQuery }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const rows = (await res.json()) as Array<{ document?: FirestoreRestDoc }>;
  const results: Array<T & { id: string }> = [];
  for (const row of rows) {
    if (row.document && row.document.fields) {
      results.push(decodeDocument<T>(row.document));
    }
  }
  return results;
}

export async function getDocument<T>(
  collectionId: string,
  docId: string,
  bearerToken?: string
): Promise<(T & { id: string }) | null> {
  const url = `${getBaseDocumentsUrl()}/${encodeURIComponent(collectionId)}/${encodeURIComponent(
    docId
  )}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(bearerToken),
  });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const doc = (await res.json()) as FirestoreRestDoc;
  return decodeDocument<T>(doc);
}

export async function createDocument<T>(
  collectionId: string,
  docId: string,
  data: Record<string, unknown>,
  options: {
    bearerToken?: string;
    serverTimestampFields?: string[];
  } = {}
): Promise<T & { id: string }> {
  const { bearerToken, serverTimestampFields = ['createdAt', 'updatedAt'] } = options;
  const name = getDocumentResourceName(collectionId, docId);

  const write: Record<string, unknown> = {
    update: {
      name,
      fields: encodeFields(data),
    },
    currentDocument: { exists: false },
  };

  if (serverTimestampFields.length > 0) {
    write.updateTransforms = serverTimestampFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    }));
  }

  const url = `${getBaseDocumentsUrl()}:commit`;
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(bearerToken),
    body: JSON.stringify({ writes: [write] }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const commitRes = (await res.json()) as { commitTime?: string };
  const commitTime = commitRes.commitTime || new Date().toISOString();
  const timestamps: Record<string, string> = {};
  for (const field of serverTimestampFields) {
    timestamps[field] = commitTime;
  }

  return {
    id: docId,
    ...data,
    ...timestamps,
  } as T & { id: string };
}

export async function updateDocument<T>(
  collectionId: string,
  docId: string,
  data: Record<string, unknown>,
  options: {
    bearerToken: string;
    serverTimestampFields?: string[];
  }
): Promise<T & { id: string }> {
  const { bearerToken, serverTimestampFields = ['updatedAt'] } = options;
  const name = getDocumentResourceName(collectionId, docId);
  const fieldPaths = Object.keys(data);

  const write: Record<string, unknown> = {
    update: {
      name,
      fields: encodeFields(data),
    },
    updateMask: {
      fieldPaths,
    },
    currentDocument: { exists: true },
  };

  if (serverTimestampFields.length > 0) {
    write.updateTransforms = serverTimestampFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    }));
  }

  const url = `${getBaseDocumentsUrl()}:commit`;
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(bearerToken),
    body: JSON.stringify({ writes: [write] }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const updated = await getDocument<T>(collectionId, docId, bearerToken);
  if (!updated) {
    throw new FirestoreApiError('Updated document could not be retrieved.', 404, 'NOT_FOUND');
  }
  return updated;
}

export async function deleteDocument(
  collectionId: string,
  docId: string,
  bearerToken: string
): Promise<void> {
  const url = `${getBaseDocumentsUrl()}/${encodeURIComponent(collectionId)}/${encodeURIComponent(
    docId
  )}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: buildHeaders(bearerToken),
  });

  if (!res.ok && res.status !== 404) {
    throw await parseErrorResponse(res);
  }
}
