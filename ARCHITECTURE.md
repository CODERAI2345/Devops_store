# Architecture

This document describes the architecture of **DevOps Store (Central Hub)** based on the current codebase.

## High-Level System Diagram

```mermaid
flowchart LR
    User["Browser / PWA Client"]
    Router["React Router SPA<br/>(src/App.tsx)"]
    Hooks["useCentralHub & AuthContext"]
    LocalCache["localStorage<br/>(Hub DB, Email, Progress, Bookmarks)"]
    Express["Express Server<br/>(server.ts :3000)"]
    MemCache["In-Memory Cache<br/>(15m TTL, max 300 entries)"]
    Firestore["Cloud Firestore<br/>(firebase-applet-config.json)"]
    PostHog["PostHog Analytics<br/>(src/lib/posthog.ts)"]
    External["External Sites<br/>(YouTube, Threads, Web/Labs, Meta CDN)"]

    User --> Router
    Router --> Hooks
    Hooks <--> LocalCache
    Hooks <--> Firestore
    Router --> PostHog
    Router -->|"GET /api/*"| Express
    Express <--> MemCache
    Express -->|"HTML / oEmbed / Image fetch"| External
```

## Runtime Layers

### 1. Client SPA (`src/`)

- **Bootstrap**: `src/main.tsx` initializes PostHog (`src/lib/posthog.ts`) and renders `<App />` wrapped in `<ErrorBoundary>` and `<AuthProvider>`.
- **Routing**: `src/App.tsx` defines two explicit routes in `<Routes>`:
  - `/admin/export` → `AdminExport` (standalone Excel export portal)
  - `/*` → `MainApp`, which resolves the active view from `location.pathname`:
    - `/` (default) → `LandingPage` (lazy-loaded)
    - `/feed` → Main curated library, filters, search, add/enrich modals, and mobile Reels feed
    - `/dashboard` → `UserDashboard` (per-email completed count & bookmarked resources)
    - `/admin` and `/admin/*` → `AdminLayout` with tabbed views:
      - `/admin` → `AdminOverview`
      - `/admin/links` or `/admin/dashboard` → Link manager (rendered by `MainApp`)
      - `/admin/users` → `AdminUsers`
      - `/admin/activity` → `AdminActivity`
      - `/admin/content` → `AdminContentAnalytics`
      - `/admin/access-logs` → `AdminAccessLogs`
      - `/admin/settings` → `AdminSettings`
- **Code Splitting**: `vite.config.ts` splits vendor bundles into `vendor-react`, `vendor-motion`, `vendor-icons`, `vendor-firebase`, and `vendor-utils` (`xlsx`, `embla-carousel-react`). `LandingPage` is loaded with `React.lazy`.

### 2. State Management & Caching

#### Content State (`src/hooks/useCentralHub.ts`)
- Holds the full `HubDB` (14 typed arrays), active tab, search query, date filter, starred-only toggle, initial loading flag, and toast notifications.
- On startup, hydrates synchronously from `localStorage` key `centralhub_cached_db_v2` (normalizing legacy playlist items stuck in `yt` and falling back to `SEED_THREADS_ITEMS` if `th` is empty).
- Opens a real-time Firestore `onSnapshot` listener on `public_items` ordered by `ts desc`.
- Performs **in-memory normalization** during reads (zero Firestore writes inside snapshot callbacks):
  - Re-routes items with `pid` or `list=` / `/playlist` URLs into `ypl`.
  - Re-routes Instagram Reel URLs accidentally typed as `igp` or `web` into `ig`.
  - Re-routes Threads URLs typed as `web` into `th`.
  - Defaults `isProtected` to `true` for `Advanced` labs when undefined.
- Persists snapshots asynchronously to `localStorage` via `requestIdleCallback` (with `setTimeout(..., 50)` fallback).
- Implements **optimistic updates with rollback** for `addItem`, `deleteItem`, and `toggleStar`; `updateItem` updates optimistically (including moving items across category arrays if `type` changes) and logs/toasts on error.
- Firestore itself is configured in `src/firebase.ts` with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.

#### Identity, Progress & Bookmarks (`src/context/AuthContext.tsx`)
- Uses **passwordless email-only access** (no Firebase Auth session):
  - Validates and normalizes email addresses client-side.
  - Persists email under `localStorage` key `devops_store_user_email_v1`.
  - Derives a deterministic UID (`email_<slug>_<fnv1a_hex>`) and display name.
  - Computes `role` using `isUserAdmin(email)` from `src/lib/adminAnalytics.ts`.
  - Non-blockingly writes/merges profile data to `user_profiles/{uid}` and logs to `access_logs`.
- Stores per-email progress and bookmarks in `localStorage`:
  - `devops_store_progress_v1_<uid>` (falls back to legacy key)
  - `devops_store_bookmarks_v1_<uid>` (falls back to legacy key)
- Note: Even though `user_progress` and `user_bookmarks` exist in `firebase-blueprint.json` and `firestore.rules`, `AuthContext.tsx` currently persists progress and bookmarks in `localStorage` only and records activity events to `activity_logs`.
- Removes legacy `localStorage.adminAuth` on mount.

### 3. Express Backend (`server.ts`)

Runs on hardcoded port `3000` (binds `0.0.0.0`) with `express.json({ limit: "50mb" })`.

- **In-memory cache**: `Map<string, { data: any; expiresAt: number }>` with a 15-minute TTL and FIFO eviction at 300 entries.
- **API routes** (documented fully in [APIS.md](./APIS.md)):
  - `GET /api/threads-meta`
  - `GET /api/image-proxy`
  - `GET /api/scrape-meta`
  - `GET /api/youtube-meta`
- **Dev vs. Prod serving**:
  - When `NODE_ENV !== "production"`, attaches Vite middleware (`appType: "spa"`) and transforms `index.html` for all unmatched routes.
  - When `NODE_ENV === "production"`, serves static files from `dist/` and falls back to `dist/index.html`.

## Data Model (Firestore)

Defined in `firebase-blueprint.json`, `firestore.rules`, and `src/types.ts`:

| Collection | Primary Model | Purpose | Active Usage |
| --- | --- | --- | --- |
| `public_items` | `HubItem` (14 types) | All curated resource items | Read/write via `useCentralHub` |
| `user_profiles` | `UserProfile` | Email-derived user profiles | Written by `AuthContext.enterWithEmail`; read/updated by `AdminUsers`, `AdminOverview` |
| `activity_logs` | `ActivityLog` | Platform activity stream | Written by `AuthContext`; read by `AdminActivity`, `AdminOverview` |
| `access_logs` | `AccessLog` | Login/access audit entries | Written by `AuthContext`; read by `AdminAccessLogs` |
| `analytics` | `AnalyticsEvent` | Interaction event stream | Written by `src/analytics.ts` |
| `user_progress` | `UserProgress` | Per-user completion state | Defined in schema/rules; client currently uses `localStorage` |
| `user_bookmarks` | `UserBookmark` | Per-user saved shortcuts | Read by `fetchBookmarksCount()` in `adminAnalytics.ts`; client currently writes to `localStorage` |

### `HubItem` Types

| Type Key | Category | Notable Extra Fields |
| --- | --- | --- |
| `yt` | YouTube Video | `duration`, `topics`, `vid` |
| `ys` | YouTube Shorts | `duration`, `topics`, `vid` |
| `ypl` | YouTube Playlist | `count`, `topics`, `pid`, `vid`, `videoList`, `progressStatus`, `completedVideos`, `difficulty`, `notes` |
| `li` | LinkedIn Profile | `company`, `location`, `skills` |
| `lp` | LinkedIn Post | `company`, `postType`, `tags`, `heading` |
| `blog` | Blog Article | `platform`, `tags` |
| `email` | Job/HR Contact | `company`, `email`, `role`, `tags` |
| `tw` | X/Twitter Post | `handle`, `heading`, `tags` |
| `git` | GitHub Repo | `stars`, `forks`, `language`, `topics` |
| `ig` | Instagram Reel | `shortcode`, `heading`, `tags` |
| `igp` | Instagram Post | `shortcode`, `heading`, `tags` |
| `th` | Threads Post | `handle`, `heading`, `tags`, `shortcode`, `media`, `images`, `videos`, `videoUrl` |
| `web` | Web Resource | `tags`, `domain` |
| `lab` | Hands-on Lab | `tags`, `platform`, `duration`, `difficulty` |

All items extend `BaseItem`: `id`, `type`, `url`, `title`, `author`, `description`, `date`, `ts`, `starred`, optional `thumbnail`, and optional `isProtected`.

## Analytics Architecture

1. **PostHog (`src/lib/posthog.ts`)**: Initialized in `src/main.tsx`. Validates that `VITE_POSTHOG_KEY` starts with `phc_`, is at least 30 chars, and is not a placeholder; otherwise runs safely in no-op stub mode to prevent `401`/`404` noise. Manual SPA `page_view` tracking fires from `MainApp` on pathname/tab changes.
2. **Firestore Analytics (`src/analytics.ts`)**: Logs `view`, `like`, `tab_click`, and `copy` events with a per-tab `sessionStorage` ID (`analytics_session_id`).
3. **Admin Audit Helpers (`src/lib/adminAnalytics.ts`)**: Logs `activity_logs` and `access_logs` and provides queries for the admin console.

## Design System

Defined in `src/index.css` using Tailwind CSS v4 `@theme` tokens:

- **Main library palette (light editorial sage theme)**:
  - Canvas: `#F3F6F1` (`--color-sage-bg`)
  - Primary text: `#0E1F18` (`--color-forest`)
  - Accent: `#0B6B4A` (`--color-evergreen`)
  - Muted text: `#46594F` (`--color-sage-muted`)
  - Soft surface: `#E4ECE5` (`--color-sage-soft`)
  - Border: `#C9D6CC` (`--color-sage-border`)
  - CTA highlight: `#A3F069` (`--color-lime-cta`)
  - Card surface: `#FFFFFF` (`--color-card-white`)
- **Typography**: `Inter` (body) and `Space Grotesk` (display).
- **Dark-mode surfaces**: `/dashboard` and `/admin/*` still use dark glassmorphic palettes (`#070913` / `#0B0F19` with violet/fuchsia accents).

## Known Architectural Debt & Legacy Artifacts

- **Duplicate / legacy modules**:
  - `src/posthog.ts` (legacy, unused) vs. `src/lib/posthog.ts` (active).
  - `src/contexts/AuthContext.tsx` is a 3-line re-export shim for `src/context/AuthContext.tsx`.
  - `src/utils/authShadow.ts` is left over from a previous phone-number-to-shadow-email Firebase Auth design.
- **Large monolithic components**: `src/App.tsx` (3,051 lines), `src/components/Cards.tsx` (1,551 lines), `src/components/LandingPage.tsx` (1,533 lines), and `src/components/Modal.tsx` (1,255 lines).
- **UI vs. rule mismatch**: `AdminSettings.tsx` describes strict RLS and zero-trust rules, but `firestore.rules` currently allows open access (`if true`). See [SECURITY.md](./SECURITY.md).
- **Root-level scripts**: 159 one-off patch/fix/update/test scripts remain in the project root outside `src/`.
- **Hardcoded server port**: `server.ts` hardcodes `PORT = 3000` instead of reading `process.env.PORT`.
