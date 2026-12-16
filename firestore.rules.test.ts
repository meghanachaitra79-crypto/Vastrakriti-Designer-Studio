/**
 * Payload-First Security TDD specification for Vastrakriti Designer Studio Firestore Rules.
 * Verifies all "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actor: 'public' | 'nonAdminUser' | 'unverifiedAdminEmail' | 'verifiedAdmin';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated service creation blocked',
    operation: 'create',
    path: '/services/hack-svc',
    actor: 'public',
    payload: {
      name: 'Unauthorized Service',
      description: 'Should be rejected by rules.',
      category: 'Custom Tailoring',
      imageUrl: 'https://example.com/img.jpg',
      isActive: true,
      displayOrder: 1,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof blocked',
    operation: 'create',
    path: '/services/spoof-svc',
    actor: 'unverifiedAdminEmail',
    payload: {
      name: 'Spoofed Service',
      description: 'Blocked because email_verified is false.',
      category: 'Bridal Couture',
      imageUrl: 'https://example.com/img.jpg',
      isActive: true,
      displayOrder: 1,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-granting admin role blocked',
    operation: 'create',
    path: '/admins/attacker-uid',
    actor: 'nonAdminUser',
    payload: {
      email: 'attacker@example.com',
      role: 'admin',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Public list on private customer enquiries blocked',
    operation: 'list',
    path: '/enquiries',
    actor: 'public',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Non-admin get on draft collection (isPublished=false) blocked',
    operation: 'get',
    path: '/collections/draft-lookbook',
    actor: 'nonAdminUser',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Public get on inactive service (isActive=false) blocked',
    operation: 'get',
    path: '/services/inactive-service',
    actor: 'public',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow ghost field rejected on service creation',
    operation: 'create',
    path: '/services/shadow-svc',
    actor: 'verifiedAdmin',
    payload: {
      name: 'Valid Name',
      description: 'Valid description for service.',
      category: 'Handcraft & Art',
      imageUrl: 'https://example.com/img.jpg',
      isActive: true,
      displayOrder: 1,
      isVerified: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Public enquiry cannot forge Confirmed status',
    operation: 'create',
    path: '/enquiries/enq-forged',
    actor: 'public',
    payload: {
      customerName: 'Test Client',
      phone: '+91 9876543210',
      email: 'client@example.com',
      requestedService: 'Hand Painting',
      preferredDate: '2026-12-20',
      message: 'Custom bridal saree request.',
      status: 'Confirmed',
      adminNotes: '',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Admin cannot mutate immutable customer PII on enquiry update',
    operation: 'update',
    path: '/enquiries/enq-existing',
    actor: 'verifiedAdmin',
    payload: {
      customerName: 'Tampered Name',
      status: 'Confirmed',
      adminNotes: 'Confirmed slot.',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-HTTPS javascript URI rejected in gallery imageUrl',
    operation: 'create',
    path: '/gallery/xss-img',
    actor: 'verifiedAdmin',
    payload: {
      title: 'XSS Attempt',
      description: 'Injected URI scheme.',
      category: 'Embroidery',
      imageUrl: 'javascript:alert(1)',
      isPublished: true,
      displayOrder: 1,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated client createdAt timestamp rejected',
    operation: 'create',
    path: '/collections/backdated-col',
    actor: 'verifiedAdmin',
    payload: {
      name: 'Backdated Collection',
      description: 'Attempting to spoof createdAt.',
      category: 'Traditional Collection',
      imageUrl: 'https://example.com/img.jpg',
      isPublished: true,
      displayOrder: 1,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Oversized / invalid document ID rejected by isValidId',
    operation: 'create',
    path: `/services/${'a'.repeat(180)}`,
    actor: 'verifiedAdmin',
    payload: {
      name: 'ID Poisoning',
      description: 'Oversized document ID.',
      category: 'Custom Tailoring',
      imageUrl: 'https://example.com/img.jpg',
      isActive: true,
      displayOrder: 1,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
];
