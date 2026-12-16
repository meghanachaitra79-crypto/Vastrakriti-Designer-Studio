import crypto from 'crypto';
import { Router, type Response } from 'express';
import {
  type AuthenticatedRequest,
  optionalAuth,
  requireAdmin,
} from './auth.ts';
import {
  createDocument,
  deleteDocument,
  FirestoreApiError,
  getDocument,
  queryCollection,
  updateDocument,
} from './firestoreRest.ts';
import {
  INITIAL_COLLECTIONS,
  INITIAL_GALLERY,
  INITIAL_SERVICES,
  INITIAL_STUDIO_SETTINGS,
} from './seedData.ts';
import {
  collectionInputSchema,
  docIdSchema,
  enquiryCreateSchema,
  enquiryStatusUpdateSchema,
  formatZodError,
  galleryInputSchema,
  serviceInputSchema,
  studioSettingsSchema,
} from './validation.ts';

const router = Router();

function generateSafeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function handleRouteError(res: Response, err: unknown): void {
  if (err instanceof FirestoreApiError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('API Error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
}

function sortByOrder<T extends { displayOrder?: number; createdAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  });
}

// -----------------------------------------------------------------------------
// Health & Auth Verification
// -----------------------------------------------------------------------------

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'vastrakriti-api',
    database: 'cloud-firestore',
  });
});

router.get('/auth/me', optionalAuth, (req: AuthenticatedRequest, res) => {
  if (!req.verifiedUser) {
    res.json({ authenticated: false, isAdmin: false });
    return;
  }
  res.json({
    authenticated: true,
    isAdmin: req.verifiedUser.isAdmin,
    email: req.verifiedUser.email,
    displayName: req.verifiedUser.displayName,
    uid: req.verifiedUser.uid,
  });
});

// -----------------------------------------------------------------------------
// 1. Services (Public Read Active + Admin CRUD)
// -----------------------------------------------------------------------------

router.get('/services', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const wantsAll = req.query.includeAll === 'true';
    const isAdmin = Boolean(req.verifiedUser?.isAdmin);
    const publishedOnly = !(wantsAll && isAdmin);

    const items = await queryCollection<{
      name: string;
      description: string;
      category: string;
      imageUrl: string;
      isActive: boolean;
      displayOrder: number;
      createdAt: string;
      updatedAt: string;
    }>('services', {
      publishedOnly,
      publishedField: 'isActive',
      bearerToken: isAdmin ? req.verifiedUser?.idToken : undefined,
    });

    res.json({ items: sortByOrder(items) });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.post('/services', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const docId = generateSafeId('svc');
    const created = await createDocument('services', docId, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['createdAt', 'updatedAt'],
    });
    res.status(201).json({ item: created });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.put('/services/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const updated = await updateDocument('services', idCheck.data, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['updatedAt'],
    });
    res.json({ item: updated });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.delete('/services/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    await deleteDocument('services', idCheck.data, req.verifiedUser!.idToken);
    res.json({ deleted: true, id: idCheck.data });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// -----------------------------------------------------------------------------
// 2. Collections (Public Read Published + Admin CRUD)
// -----------------------------------------------------------------------------

router.get('/collections', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const wantsAll = req.query.includeAll === 'true';
    const isAdmin = Boolean(req.verifiedUser?.isAdmin);
    const publishedOnly = !(wantsAll && isAdmin);

    const items = await queryCollection<{
      name: string;
      description: string;
      category: 'Traditional Collection' | 'Western Collection';
      imageUrl: string;
      isPublished: boolean;
      displayOrder: number;
      createdAt: string;
      updatedAt: string;
    }>('collections', {
      publishedOnly,
      publishedField: 'isPublished',
      bearerToken: isAdmin ? req.verifiedUser?.idToken : undefined,
    });

    res.json({ items: sortByOrder(items) });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.post('/collections', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const parsed = collectionInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const docId = generateSafeId('col');
    const created = await createDocument('collections', docId, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['createdAt', 'updatedAt'],
    });
    res.status(201).json({ item: created });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.put('/collections/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    const parsed = collectionInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const updated = await updateDocument('collections', idCheck.data, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['updatedAt'],
    });
    res.json({ item: updated });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.delete('/collections/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    await deleteDocument('collections', idCheck.data, req.verifiedUser!.idToken);
    res.json({ deleted: true, id: idCheck.data });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// -----------------------------------------------------------------------------
// 3. Gallery (Public Read Published + Admin CRUD)
// -----------------------------------------------------------------------------

router.get('/gallery', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const wantsAll = req.query.includeAll === 'true';
    const isAdmin = Boolean(req.verifiedUser?.isAdmin);
    const publishedOnly = !(wantsAll && isAdmin);

    const items = await queryCollection<{
      title: string;
      description: string;
      category: string;
      imageUrl: string;
      isPublished: boolean;
      displayOrder: number;
      createdAt: string;
      updatedAt: string;
    }>('gallery', {
      publishedOnly,
      publishedField: 'isPublished',
      bearerToken: isAdmin ? req.verifiedUser?.idToken : undefined,
    });

    res.json({ items: sortByOrder(items) });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.post('/gallery', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const parsed = galleryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const docId = generateSafeId('gal');
    const created = await createDocument('gallery', docId, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['createdAt', 'updatedAt'],
    });
    res.status(201).json({ item: created });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.put('/gallery/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    const parsed = galleryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const updated = await updateDocument('gallery', idCheck.data, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['updatedAt'],
    });
    res.json({ item: updated });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.delete('/gallery/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    await deleteDocument('gallery', idCheck.data, req.verifiedUser!.idToken);
    res.json({ deleted: true, id: idCheck.data });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// -----------------------------------------------------------------------------
// 4. Customer Enquiries (Public Create + Strictly Admin-Only Read/Manage)
// -----------------------------------------------------------------------------

router.post('/enquiries', async (req, res) => {
  try {
    const parsed = enquiryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const docId = generateSafeId('enq');
    const created = await createDocument(
      'enquiries',
      docId,
      {
        ...parsed.data,
        status: 'Pending',
        adminNotes: '',
      },
      {
        serverTimestampFields: ['createdAt', 'updatedAt'],
      }
    );

    res.status(201).json({
      enquiry: {
        id: created.id,
        customerName: parsed.data.customerName,
        requestedService: parsed.data.requestedService,
        preferredDate: parsed.data.preferredDate,
        status: 'Pending',
      },
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.get('/enquiries', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const items = await queryCollection<{
      customerName: string;
      phone: string;
      email: string;
      requestedService: string;
      preferredDate: string;
      message: string;
      status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
      adminNotes: string;
      createdAt: string;
      updatedAt: string;
    }>('enquiries', {
      publishedOnly: false,
      bearerToken: req.verifiedUser!.idToken,
    });

    items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    res.json({ items });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.patch('/enquiries/:id/status', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    const parsed = enquiryStatusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const updated = await updateDocument('enquiries', idCheck.data, parsed.data, {
      bearerToken: req.verifiedUser!.idToken,
      serverTimestampFields: ['updatedAt'],
    });
    res.json({ item: updated });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.delete('/enquiries/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const idCheck = docIdSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      res.status(400).json({ error: formatZodError(idCheck.error) });
      return;
    }

    await deleteDocument('enquiries', idCheck.data, req.verifiedUser!.idToken);
    res.json({ deleted: true, id: idCheck.data });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// -----------------------------------------------------------------------------
// 5. Website Settings (Public Read + Admin Update)
// -----------------------------------------------------------------------------

router.get('/settings', async (_req, res) => {
  try {
    const doc = await getDocument('settings', 'studio');
    res.json({ settings: doc });
  } catch (err) {
    handleRouteError(res, err);
  }
});

router.put('/settings', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const parsed = studioSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    const existing = await getDocument('settings', 'studio', req.verifiedUser!.idToken);
    const saved = existing
      ? await updateDocument('settings', 'studio', parsed.data, {
          bearerToken: req.verifiedUser!.idToken,
          serverTimestampFields: ['updatedAt'],
        })
      : await createDocument('settings', 'studio', parsed.data, {
          bearerToken: req.verifiedUser!.idToken,
          serverTimestampFields: ['updatedAt'],
        });

    res.json({ settings: saved });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// -----------------------------------------------------------------------------
// Admin-Only One-Time Catalog Seed (Idempotent — never overwrites existing items)
// -----------------------------------------------------------------------------

router.post('/admin/seed', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const token = req.verifiedUser!.idToken;
    let createdServices = 0;
    let createdCollections = 0;
    let createdGallery = 0;
    let createdSettings = false;

    const existingSettings = await getDocument('settings', 'studio', token);
    if (!existingSettings) {
      await createDocument('settings', 'studio', INITIAL_STUDIO_SETTINGS, {
        bearerToken: token,
        serverTimestampFields: ['updatedAt'],
      });
      createdSettings = true;
    }

    for (const svc of INITIAL_SERVICES) {
      const { id, ...fields } = svc;
      const existing = await getDocument('services', id, token);
      if (!existing) {
        await createDocument('services', id, fields, {
          bearerToken: token,
          serverTimestampFields: ['createdAt', 'updatedAt'],
        });
        createdServices++;
      }
    }

    for (const col of INITIAL_COLLECTIONS) {
      const { id, ...fields } = col;
      const existing = await getDocument('collections', id, token);
      if (!existing) {
        await createDocument('collections', id, fields, {
          bearerToken: token,
          serverTimestampFields: ['createdAt', 'updatedAt'],
        });
        createdCollections++;
      }
    }

    for (const item of INITIAL_GALLERY) {
      const { id, ...fields } = item;
      const existing = await getDocument('gallery', id, token);
      if (!existing) {
        await createDocument('gallery', id, fields, {
          bearerToken: token,
          serverTimestampFields: ['createdAt', 'updatedAt'],
        });
        createdGallery++;
      }
    }

    res.json({
      seeded: true,
      created: {
        settings: createdSettings ? 1 : 0,
        services: createdServices,
        collections: createdCollections,
        gallery: createdGallery,
      },
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

export default router;
