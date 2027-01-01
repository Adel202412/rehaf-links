# Security Specification — REHAF Private Visitor Analytics

## 1. Data Invariants
- `/visits/{visitId}` stores strictly anonymous counts: `section` (`home`, `store`, `setup`, `games`), `day` (`YYYY-MM-DD`), `isUniqueDay` (boolean), and `createdAt` (`request.time`). Zero PII (no names, emails, IP addresses, or user agents).
- Anyone may `create` a valid `/visits/{visitId}` event (rate-limited client-side via `sessionStorage` per section per session).
- Only a verified administrator (`request.auth.token.email_verified == true` and matching `mr.soufi1990@gmail.com` or present in `/admins/{uid}`) may `get`, `list`, or `delete` `/visits` documents.
- `/visits/{visitId}` documents are immutable (`allow update: if false`).
- `/admins/{uid}` cannot be created, updated, or deleted from any client SDK.
- All other paths are denied by the top-level catch-all rule.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read of `/visits`**: anonymous `get` / `list` -> `PERMISSION_DENIED`.
2. **Non-admin authenticated read of `/visits`**: signed-in user `other@example.com` tries `list` -> `PERMISSION_DENIED`.
3. **Unverified admin email spoofing**: email equals `mr.soufi1990@gmail.com` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Ghost/shadow field injection on create**: `{ section: "home", day: "2027-01-01", isUniqueDay: true, createdAt: serverTime, extra: "pwn" }` -> `PERMISSION_DENIED`.
5. **Invalid section enum**: `{ section: "admin_secret", day: "2027-01-01", isUniqueDay: true, createdAt: serverTime }` -> `PERMISSION_DENIED`.
6. **Malformed date string**: `{ section: "home", day: "2027/1/1", isUniqueDay: true, createdAt: serverTime }` -> `PERMISSION_DENIED`.
7. **Forged client timestamp**: `{ section: "home", day: "2027-01-01", isUniqueDay: true, createdAt: "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`.
8. **Type poisoning**: `{ section: "home", day: "2027-01-01", isUniqueDay: "yes", createdAt: serverTime }` -> `PERMISSION_DENIED`.
9. **Oversized or invalid document ID**: `/visits/${"a".repeat(200)}` -> `PERMISSION_DENIED`.
10. **Mutating an existing visit**: `updateDoc` on `/visits/{id}` even as admin -> `PERMISSION_DENIED`.
11. **Self-assigning admin role**: `setDoc` on `/admins/{myUid}` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
12. **Reading another user's admin doc**: non-admin `get` on `/admins/{otherUid}` -> `PERMISSION_DENIED`.
