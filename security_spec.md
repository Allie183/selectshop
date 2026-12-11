# Security Specification & Payload-First TDD

## 1. Data Invariants
1. Every document ID (`itemId`, `participantId`, `userId`, `orderId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
2. Every `GoodFindItem` created must have `authorId == request.auth.uid`, `isPublic == true`, verified email (`request.auth.token.email_verified == true`), server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and `totalPoolQty == 0` unless initialized with the host's participant doc in the same atomic batch.
3. No shadow/ghost fields (e.g., `isAdmin`, `isVerified`) are allowed on any document via strict `hasAll` + `hasOnly` on `create` and `affectedKeys().hasOnly(...)` on `update`.
4. `authorId` and `createdAt` are immutable across updates.
5. `GroupBuyParticipant` writes require the parent `items/{itemId}` document to exist with `hasGroupBuy == true`, `userId == request.auth.uid`, and `quantity` between 1 and 50.
6. Pool updates to `totalPoolQty` and `participantsCount` on `items/{itemId}` cannot exceed `poolMaxQty`, cannot go below `0`, and cannot modify `title`, `authorId`, `regularPrice`, or `groupPrice`.
7. Likes on `items/{itemId}` (`likesCount` +/- 1) must be atomically paired with creating or deleting `items/{itemId}/likes/{request.auth.uid}` via `existsAfter`.
8. PII (`users/{userId}` containing `email`) is strictly isolated to the owner (`request.auth.uid == userId`).
9. Every `allow list` rule enforces explicit `resource.data` or owner/parent conditions rather than blanket `isSignedIn()` reads.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Item Create**: `authorId: "other-user-uid"` while signed in as `userA` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Item create with extra field `isFeaturedAdmin: true` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Item create with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Fake Timestamp Forgery**: Item create with client timestamp `createdAt: "2020-01-01T00:00:00Z"` -> `PERMISSION_DENIED`.
5. **Resource Poisoning via Oversized String**: Item create with `title` > 100 chars or `imageUrl` > 500 chars (base64 blob) -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Document path `/items/invalid$id!with*spaces` -> `PERMISSION_DENIED`.
7. **Orphaned Participant Write**: Creating `/items/nonexistent_item/participants/p1` -> `PERMISSION_DENIED`.
8. **Pool Price Tampering by Non-Author**: Non-author updates `groupPrice: 1` on `items/{itemId}` -> `PERMISSION_DENIED`.
9. **Pool Overflow Attack**: Updating `totalPoolQty: 9999` exceeding `poolMaxQty: 15` -> `PERMISSION_DENIED`.
10. **Free-Ride Like Inflation**: Updating `likesCount` on `items/{itemId}` without atomic `likes/{uid}` doc creation (`existsAfter` check) -> `PERMISSION_DENIED`.
11. **Cross-User PII Read**: `userB` calling `get` or `list` on `/users/userA` -> `PERMISSION_DENIED`.
12. **Author Hijack on Update**: `author` attempting to change `authorId` or `createdAt` during update -> `PERMISSION_DENIED`.
