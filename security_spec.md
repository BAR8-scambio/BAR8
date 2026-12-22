# BAR8 Security Specification (Phase 0 TDD)

## Data Invariants
1. **PII Isolation**: `email`, `phone`, `savedSearches`, `blockedUserIds`, and `resumeUrl` exist exclusively in `/users_private/{userId}` and can only be read by `request.auth.uid == userId` or a verified admin.
2. **Identity Integrity**: Every document created with an `ownerId`, `buyerId`, `proposerId`, `applicantId`, `reviewerId`, `reporterId`, or `senderId` must match `request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `createdAt`, `ownerId`, `buyerId`, `sellerId`, `proposerId`, `receiverId`, `applicantId`, `employerId` cannot be altered after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
4. **Admin Bootstrap Guard**: Admin privileges require either `request.auth.token.email == 'carpenteriafaberart@gmail.com' && request.auth.token.email_verified == true` or an existing `/admins/$(request.auth.uid)` doc.
5. **Master Gate Messaging**: Messages in `/conversations/{convId}/messages/{msgId}` require `get()` on parent `/conversations/{convId}` verifying `request.auth.uid in parent.participantIds`.
6. **Terminal State Locking**: Once an `Order` reaches `completed` or `refunded`, or a `TradeProposal` reaches `rejected` or `completed`, non-admin users cannot mutate it.
7. **Anti-Self-Review**: A `Review` cannot have `reviewerId == targetUserId`.
8. **No Shadow Fields**: Strict `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.
9. **Path ID Hardening**: All single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, length `<= 128`).
10. **Secure List Queries**: `allow list` rules strictly evaluate `resource.data` (e.g., `status == 'active'` for public catalog, `participantIds` contains caller for conversations, owner match for private collections).

## The Dirty Dozen Adversarial Payloads
1. **Spoofed Listing Owner**: `{ ownerId: "victim-uid", title: "Test", ... }` -> DENIED
2. **Shadow Admin Privilege on UserPrivate**: `{ uid: "me", suspended: false, isAdmin: true, ... }` -> DENIED
3. **Email Spoof Without Verification**: Token `{ email: "carpenteriafaberart@gmail.com", email_verified: false }` writing `/platform_config/pricing` -> DENIED
4. **Poisoned Document ID**: Path `/listings/../../bad$id` or >128 chars -> DENIED
5. **PII Read Leak**: Non-owner attempting `get /users_private/other-uid` -> DENIED
6. **Client-Injected Timestamp**: Creating listing with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED
7. **Self-Review Exploit**: Creating review with `reviewerId == targetUserId` -> DENIED
8. **Message Injection Into Stranger Thread**: Creating message under `/conversations/strangerConv/messages/m1` -> DENIED
9. **Value Poisoning on Listing Update**: Updating `price: "free"` or `title` with 5000-char string -> DENIED
10. **Terminal Order Reopen**: Changing order from `completed` back to `escrow_held` as buyer -> DENIED
11. **User Self-Unban**: Updating `/users_private/{uid}` field `suspended: false` -> DENIED
12. **Blanket Conversation List**: Querying `/conversations` without `where('participantIds', 'array-contains', uid)` -> DENIED
