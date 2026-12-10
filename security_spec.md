# Security Specification — PT. BIO NUR HAYATI CMS

## 1. Data Invariants
1. Public visitors can read only public corporate content (`company_profile/main`, `services`, `products`, `reactors`) and can create new consultation inquiries (`inquiries`) strictly with `status == 'new'`.
2. Visitor PII in `inquiries` (`name`, `contact`, `location`, `notes`) is strictly isolated: only verified CMS administrators can `get`, `list`, `update`, or `delete` inquiry records.
3. All CMS write operations (`company_profile`, `services`, `products`, `reactors`, `admins`) require `request.auth != null`, `request.auth.token.email_verified == true`, and verified admin authorization (`dkinfo23@gmail.com` or `admins/{uid}` document).
4. Every single-document operation validates `isValidId(...)` against `^[a-zA-Z0-9_\-]+$` (<= 128 chars).
5. Every write enforces strict schema validation via `isValid[Entity](incoming())` with `hasAll` + `hasOnly` and exact `maxLength` / bounded array limits synchronized with `firebase-blueprint.json`.
6. All timestamps (`createdAt`, `updatedAt`) must strictly equal `request.time`; `createdAt` on `inquiries` is immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated CMS Write**: Anonymous write to `company_profile/main` -> `PERMISSION_DENIED`.
2. **Email Spoofing (Unverified Admin)**: `email == 'dkinfo23@gmail.com'` with `email_verified: false` writing to `services/srv-1` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Authenticated non-admin creating `admins/{theirUid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Admin creating `products/prod-x` with extra ghost field `isVerified: true` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Update**: Admin updating `services/srv-1` with undeclared key `internalFlag: true` -> `PERMISSION_DENIED`.
6. **PII Blanket Read Leak**: Non-admin signed-in user calling `get` or `list` on `inquiries` -> `PERMISSION_DENIED`.
7. **State Shortcutting on Inquiry Create**: Visitor creating `inquiries/inq-1` with `status: 'completed'` instead of `'new'` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Admin updating `inquiries/inq-1` and mutating `createdAt` or `name` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Creating `inquiries/inq-1` with client-forged `createdAt` != `request.time` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Creating `products/` with a 200-char or invalid-character ID (`../admin`) -> `PERMISSION_DENIED`.
11. **Value Poisoning / Resource Exhaustion**: Updating `company_profile/main` with a 50KB `heroTitleId` string or >8 vision items -> `PERMISSION_DENIED`.
12. **Profile Identity Spoofing**: Admin updating `company_profile/main` with `updatedBy` set to another UID -> `PERMISSION_DENIED`.
