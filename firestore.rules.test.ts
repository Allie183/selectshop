// Payload-first security specification test suite verifying all 12 Dirty Dozen attacks
// are rejected with PERMISSION_DENIED against firestore.rules.

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean; email: string } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Item Create',
    operation: 'create',
    path: '/items/item_spoof_1',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userB', title: 'Spoofed Item' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow Field Injection',
    operation: 'create',
    path: '/items/item_shadow_2',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userA', isFeaturedAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/items/item_unverified_3',
    auth: { uid: 'userA', email_verified: false, email: 'a@example.com' },
    payload: { authorId: 'userA', title: 'Unverified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Fake Client Timestamp',
    operation: 'create',
    path: '/items/item_time_4',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Oversized Base64 Image Payload',
    operation: 'create',
    path: '/items/item_bloat_5',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userA', imageUrl: 'data:image/png;base64,' + 'A'.repeat(600) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/items/bad$id*with spaces',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Participant Write',
    operation: 'create',
    path: '/items/nonexistent_item_7/participants/p_7',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { userId: 'userA', itemId: 'nonexistent_item_7', quantity: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Pool Price Tampering by Non-Author',
    operation: 'update',
    path: '/items/item_existing',
    auth: { uid: 'userB', email_verified: true, email: 'b@example.com' },
    payload: { groupPrice: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Pool Overflow Attack',
    operation: 'update',
    path: '/items/item_existing',
    auth: { uid: 'userB', email_verified: true, email: 'b@example.com' },
    payload: { totalPoolQty: 9999, participantsCount: 2 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-Atomic Like Inflation',
    operation: 'update',
    path: '/items/item_existing',
    auth: { uid: 'userB', email_verified: true, email: 'b@example.com' },
    payload: { likesCount: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/userA',
    auth: { uid: 'userB', email_verified: true, email: 'b@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable Author Hijack on Update',
    operation: 'update',
    path: '/items/item_existing',
    auth: { uid: 'userA', email_verified: true, email: 'a@example.com' },
    payload: { authorId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
];
