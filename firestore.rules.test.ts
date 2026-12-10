/**
 * Phase 0 Security Specification Test Suite for PT. BIO NUR HAYATI Firestore Rules.
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected (PERMISSION_DENIED)
 * and authorized CMS/visitor workflows are permitted.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated CMS profile write',
    collection: 'company_profile/main',
    operation: 'update',
    auth: null,
    payload: { companyName: 'Hacked Co' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Email spoofing with email_verified=false',
    collection: 'services/srv-1',
    operation: 'create',
    auth: { uid: 'spoof-uid', email: 'dkinfo23@gmail.com', email_verified: false },
    payload: { order: 1, code: '01' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-assigned admin escalation',
    collection: 'admins/attacker-uid',
    operation: 'create',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on product create',
    collection: 'products/prod-shadow',
    operation: 'create',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { order: 1, category: 'fertilizer', ghostField: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection on service update',
    collection: 'services/srv-organic',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { titleId: 'Updated', secretFlag: 'bypass' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Non-admin PII read attempt on inquiries',
    collection: 'inquiries/inq-1',
    operation: 'get',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Inquiry state shortcutting to completed on create',
    collection: 'inquiries/inq-shortcut',
    operation: 'create',
    auth: null,
    payload: {
      name: 'Visitor',
      contact: '08123456',
      sector: 'IPAL',
      capacity: '50 m3',
      location: 'Surabaya',
      notes: 'Test',
      language: 'id',
      status: 'completed',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Mutating immutable fields on inquiry update',
    collection: 'inquiries/inq-1',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { name: 'Altered Visitor', status: 'contacted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Forging client timestamp instead of server request.time',
    collection: 'inquiries/inq-time',
    operation: 'create',
    auth: null,
    payload: {
      name: 'Visitor',
      contact: '08123456',
      sector: 'IPAL',
      capacity: '50 m3',
      location: 'Jakarta',
      notes: 'Test',
      language: 'id',
      status: 'new',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'ID poisoning with invalid characters',
    collection: 'products/bad$id..hack',
    operation: 'create',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { order: 1, category: 'fertilizer' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning oversized string in profile update',
    collection: 'company_profile/main',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { heroTitleId: 'A'.repeat(1000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Identity spoofing updatedBy UID mismatch',
    collection: 'company_profile/main',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'dkinfo23@gmail.com', email_verified: true },
    payload: { updatedBy: 'other-admin-uid' },
    expected: 'PERMISSION_DENIED',
  },
];
