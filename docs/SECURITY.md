# Security Policy & Current Posture

This document transparently summarizes the current security posture of **DevOps Store (Central Hub)** based on the codebase and outlines priority hardening steps.

## Current Security Gaps (Action Required Before Public Production)

### 1. Unrestricted Firestore Security Rules (Critical)

Although `isSignedIn()`, `isOwner()`, `isAdmin()`, and `isValidItem()` helper functions are defined at the top of [firestore.rules](../firestore.rules), the active collection rules currently bypass them:

| Collection | Current Rule | Risk |
| --- | --- | --- |
| `public_items` | `allow read, create, update, delete: if true` | Anyone on the internet can modify or delete the entire catalog |
| `user_profiles` | `allow read, list: if true`; `create/update` allows `|| true`; `delete` allows `|| true` | Anyone can enumerate user emails, change roles, or delete profiles |
| `user_progress` | `allow read, list, create, update, delete: if true` | Public read/write of progress records |
| `user_bookmarks` | `allow read, list, create, update, delete: if true` | Public read/write of bookmarks |
| `activity_logs` | `allow read, write: if true` | Audit stream can be read, forged, or wiped |
| `access_logs` | `allow read, write: if true` | Access audit trail can be read, forged, or wiped |
| `analytics` | `allow read: if true`; validated `create` | Event logs are publicly readable |

> **Discrepancy Note:** `src/components/admin/AdminSettings.tsx` displays cards claiming *"Row-Level Security (RLS)"* and *"Zero-Trust rules enforced across client and database layers"*. Those statements do **not** reflect the active `firestore.rules` above.

### 2. Unauthenticated Email-Only Admin Gate (Critical)

- `src/context/AuthContext.tsx` accepts any syntactically valid email address without Firebase Auth verification (no password, magic link, or OAuth token).
- `src/components/admin/AdminLayout.tsx` grants access to `/admin/*` by checking `isUserAdmin(user.email, profile?.role)` against the hardcoded list `ADMIN_EMAILS = ['kailashee042@gmail.com']` in `src/lib/adminAnalytics.ts`.
- Any visitor who types that email into the prompt—or edits `localStorage.devops_store_user_email_v1`—bypasses the client-side admin UI gate.
- `/admin/export` (`src/components/AdminExport.tsx`) has no auth check at all and renders an `"Admin Authenticated"` badge unconditionally.

### 3. Server-Side Fetch / SSRF Surface (`server.ts`) (High)

- `GET /api/image-proxy`, `GET /api/threads-meta`, and `GET /api/scrape-meta` accept user-supplied URLs and perform server-side `fetch()` requests with `redirect: "follow"` and **no domain allowlist, private-IP blocking (e.g., `127.0.0.1`, `169.254.169.254`, RFC 1918 ranges), timeout, or response-size limit**.
- `/api/image-proxy` also sets `Access-Control-Allow-Origin: *` and returns upstream content types directly without restricting to `image/*`.
- No rate limiting is configured on any `/api/*` endpoint.

### 4. Config & Client-Side Storage Hygiene (Medium)

- `.env` exists locally in the workspace root—ensure it remains git-ignored and never committed.
- `vite.config.ts` defines `process.env.GEMINI_API_KEY` into the **client bundle** if set in the environment. Remove this `define` entry if Gemini is only ever called server-side (or unused).
- `firebase-applet-config.json` is committed in the repo (standard for public Firebase web config, though it relies entirely on strong Firestore Security Rules—see #1).
- `localStorage` stores user email, bookmarks, progress, and cached public items in plain text on the device.

### 5. XSS / HTML Injection Notes (Low–Medium)

- `generatePlaylistSvgDataUri()` in `server.ts` escapes `&`, `<`, and `>` before embedding text into an inline SVG data URI.
- Ensure any future rendering of scraped HTML/titles/descriptions continues to avoid `dangerouslySetInnerHTML` with unsanitized upstream content.

## Recommended Hardening Roadmap

1. **Enable real authentication**: Switch admin (and optionally learner) access to Firebase Authentication (Google/GitHub OAuth or email link) with verified custom claims (`request.auth.token.admin == true`).
2. **Lock down `firestore.rules`**:
   - `public_items`: `allow read: if true;` and `allow create, update, delete: if isAdmin() && isValidItem();`
   - `user_profiles`, `user_progress`, `user_bookmarks`: restrict reads/writes to `isOwner(userId) || isAdmin()`.
   - `activity_logs` & `access_logs`: restrict reads to `isAdmin()`; restrict creates to authenticated users writing their own `user_id` (no client updates/deletes).
   - `analytics`: keep `create` validated; restrict `read` to `isAdmin()`.
3. **Protect `/admin/export`**: Gate `AdminExport` behind verified admin auth instead of rendering it publicly.
4. **Harden `server.ts` endpoints**:
   - Validate target URLs against DNS-resolved private/loopback/link-local IP blocks.
   - Allowlist image proxy hosts (e.g., Meta/Threads/Instagram CDNs) and enforce `content-type: image/*`, timeouts, and max byte size.
   - Add per-IP rate limiting (e.g., `express-rate-limit`).
5. **Clean up unused secret exposure**: Remove unused `GEMINI_API_KEY` bundling from `vite.config.ts` and unused `VITE_ADMIN_PASSWORD` from `.env.example`.

## Reporting a Vulnerability

If you discover a security vulnerability in this repository, please report it privately to the repository maintainer (`kailashee042@gmail.com`) rather than opening a public issue with exploit details. Include reproduction steps and potential impact so it can be addressed promptly.
