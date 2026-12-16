# Vastrakriti Designer Studio — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Root**: All unmatched paths deny read and write by default.
2. **Public Catalog Scoping**:
   - `/services/{serviceId}`: Public visitors may `get` or `list` ONLY documents where `isActive == true`.
   - `/collections/{collectionId}`: Public visitors may `get` or `list` ONLY documents where `isPublished == true`.
   - `/gallery/{galleryId}`: Public visitors may `get` or `list` ONLY documents where `isPublished == true`.
   - `/settings/studio`: Public visitors may `get` only the singleton `studio` document; `list` and writes are admin-only.
3. **Strict PII Isolation (`/enquiries/{enquiryId}`)**:
   - Public visitors may `create` an enquiry ONLY with `status == 'Pending'`, `adminNotes == ''`, and exact server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
   - Public visitors and non-admin authenticated users can NEVER `get`, `list`, `update`, or `delete` enquiries.
   - Customer PII fields (`customerName`, `phone`, `email`, `requestedService`, `preferredDate`, `message`, `createdAt`) are immutable after creation; verified admins may update ONLY `status`, `adminNotes`, and `updatedAt`.
4. **Anti-Privilege-Escalation (`/admins/{adminId}`)**:
   - Unauthorised or unverified users cannot read, create, update, or delete `/admins/{adminId}` documents.
   - Self-assignment of admin privileges is impossible because `allow create` requires `isAdmin()`, and `allow update` is always `false`.
5. **Temporal & Structural Integrity**:
   - Every string field enforces strict `.size()` bounds and regex formats (`https://`, email, phone, `YYYY-MM-DD`).
   - Every write enforces exact keys (`hasAll` + `hasOnly`) and `affectedKeys().hasOnly(...)` on updates.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Service Creation**: `POST /services/hack-svc` without auth token.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: "meghanachaitra79@gmail.com"` and `email_verified: false` attempting `POST /services/spoof`.
3. **Self-Granting Admin Privilege**: Authenticated non-admin attempting `CREATE /admins/{uid}` with `{ email, role: "admin", createdAt }`.
4. **PII Leak (Public Read Enquiries)**: Unauthenticated or non-admin user attempting `GET /enquiries/{id}` or `LIST /enquiries`.
5. **Unpublished Collection Leak**: Unauthenticated visitor attempting `GET /collections/draft-col` where `isPublished == false`.
6. **Inactive Service Leak**: Unauthenticated visitor attempting `GET /services/hidden-svc` where `isActive == false`.
7. **Shadow Field Injection on Service**: Admin attempting `CREATE /services/s1` with extra ghost field `isVerified: true`.
8. **Enquiry Status Forgery**: Public visitor submitting `/enquiries/e1` with `status: "Confirmed"` instead of `"Pending"`.
9. **Enquiry PII Tampering on Update**: Admin attempting `UPDATE /enquiries/e1` altering `customerName` or `phone`.
10. **JavaScript URI Injection**: Admin attempting `CREATE /gallery/g1` with `imageUrl: "javascript:alert(1)"`.
11. **Backdated Timestamp Spoofing**: Submitting `createdAt` different from `request.time`.
12. **Resource Exhaustion / ID Poisoning**: Creating a document with a 200-character ID or invalid characters (`../admins`).
