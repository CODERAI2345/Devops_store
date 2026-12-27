# Workflows

Core end-to-end user and system workflows implemented in DevOps Store.

## 1. Link Ingestion, Classification & Enrichment

```mermaid
flowchart TD
    Paste["User pastes URL in Add modal / Admin Link Manager"]
    Classify["classifyUrl(url) in src/utils.ts"]
    Route{"Detected ItemType"}
    YT["GET /api/youtube-meta?url=...&force=true"]
    TH["GET /api/threads-meta?url=..."]
    Web["GET /api/scrape-meta?url=...&type=..."]
    Direct["Client-side parsing<br/>(LinkedIn, X/Twitter, Instagram, GitHub, Email)"]
    Save["useCentralHub.addItem(type, item)"]
    Opt["Optimistic UI update in hubDb"]
    FS["Firestore setDoc('public_items', id)"]

    Paste --> Classify --> Route
    Route -->|yt, ys, ypl| YT --> Save
    Route -->|th| TH --> Save
    Route -->|web, lab, blog| Web --> Save
    Route -->|li, lp, tw, ig, igp, git, email| Direct --> Save
    Save --> Opt --> FS
    FS -->|Error| Rollback["Rollback UI state + toast"]
```

Additional entry flows in `src/App.tsx`:
- **Manual blog / email entry**: `handleManualBlogSubmit`, `handleManualEmailSubmit`, and `handleFetchBlogDetails`.
- **Bulk email import**: `handleBulkEmailSubmit` extracts emails and company/role hints via `extractEmailDetails`.
- **Screenshot / photo upload**: `handlePhotoUpload` and `handleScreenshotSubmit`.
- **Re-enrich existing item**: `handleEnrich` / `handleEnrichItem` updates metadata from the relevant API or helper.

## 2. Real-Time Sync & Offline-First Read Path

1. `useCentralHub` initializes state synchronously from `localStorage` (`centralhub_cached_db_v2`) so returning users see cached content immediately.
2. It subscribes to `query(collection(db, "public_items"), orderBy("ts", "desc"))` via Firestore `onSnapshot` (backed by Firestore's IndexedDB `persistentLocalCache`).
3. On each snapshot, items are normalized **in memory** (routing playlists to `ypl`, Instagram reels to `ig`, Threads URLs to `th`, and marking `Advanced` labs `isProtected`).
4. If the `th` collection is empty, `SEED_THREADS_ITEMS` from `src/data/seedThreads.ts` is injected as fallback content.
5. The normalized snapshot is written back to `localStorage` asynchronously during browser idle time (`requestIdleCallback`).

## 3. Passwordless Email Access, Progress & Bookmarks

1. A user opens `EmailAccessModal` (via badge, `/dashboard`, or admin gate) and enters an email ID.
2. `AuthContext.enterWithEmail` validates format (`normalizeAndValidateEmail`), derives a deterministic FNV-1a-based UID (`email_<slug>_<hex>`), and saves the email to `localStorage` (`devops_store_user_email_v1`).
3. In the background, it merges the profile into `user_profiles/{uid}` and appends a `success` record to `access_logs`.
4. Clicking the check/bookmark icon on any card toggles `localStorage` keys scoped by UID:
   - `devops_store_progress_v1_<uid>`
   - `devops_store_bookmarks_v1_<uid>`
   When marking an item completed or bookmarked while an email is active, it also writes an event to Firestore `activity_logs`.
5. `/dashboard` (`UserDashboard`) aggregates all items from `hubDb`, calculates overall completion percentage, and lists filterable/searchable bookmarks.

## 4. Threads Media Carousel & 403 Auto-Healing

Meta CDN image URLs expire over time and return HTTP `403`. `ThreadsMediaCarousel.tsx` recovers automatically:

```mermaid
sequenceDiagram
    participant UI as ThreadsMediaCarousel
    participant Proxy as GET /api/image-proxy
    participant CDN as Meta CDN
    participant Scraper as scrapeThreadsMeta()

    UI->>Proxy: ?url=<imgUrl>&postUrl=<threadsUrl>&slide=<idx>
    Proxy->>CDN: Fetch image (Referer: threads.net)
    alt 200 OK
        CDN-->>Proxy: Image bytes
        Proxy-->>UI: Stream with 24h immutable cache header
    else 403 Forbidden (expired signature)
        CDN-->>Proxy: 403
        Proxy->>Scraper: Re-scrape postUrl (forceFresh=true)
        Scraper-->>Proxy: Fresh image/media URL
        Proxy->>CDN: Retry fetch with fresh URL
        CDN-->>Proxy: Image bytes
        Proxy-->>UI: Stream recovered image
    end
```

If media metadata is missing client-side, `ThreadsMediaCarousel` also calls `/api/threads-meta?url=...&refresh=true` directly.

## 5. Mobile-First Reels Feed

- `ReelsVideoFeedModal.tsx` aggregates video-capable items (`ig`, `igp`, `ys`, `yt`) with category filters (`all`, `reels`, `shorts`, `yt`).
- Supports vertical swipe navigation, double-tap heart animation, mute toggle, expandable captions, info sheet, star/copy actions, and falling back to the standard detail modal.
- **Mobile-only constraint**: In `src/App.tsx`, a `resize` listener closes `ReelsVideoFeedModal` automatically whenever `window.innerWidth >= 768`.

## 6. Admin Console & Data Export

1. Navigating to `/admin/*` renders `AdminLayout.tsx`.
2. `AdminLayout` checks `isUserAdmin(user.email, profile?.role)` against `ADMIN_EMAILS` (`['kailashee042@gmail.com']`) in `src/lib/adminAnalytics.ts`.
3. Authorized admins can switch between:
   - **Dashboard (`AdminOverview`)**: User counts, recent activity, bookmark totals.
   - **Manage Links**: Inline feed/link creation & management view passed from `MainApp`.
   - **Users (`AdminUsers`)**: List users and toggle `role` (`admin`/`user`) or `status` (`active`/`suspended`).
   - **Activity Feed (`AdminActivity`)**: Latest 100 entries from `activity_logs`.
   - **Content Analytics (`AdminContentAnalytics`)**: Collection counts and bookmark stats.
   - **Access Logs (`AdminAccessLogs`)**: Latest 100 entries from `access_logs`.
   - **Settings (`AdminSettings`)**: Allowlist overview, policy cards, and export trigger.
4. **Excel Export (`/admin/export`)**: `AdminExport.tsx` dynamically imports `xlsx` (`SheetJS`) to export either a single selected collection (`<Collection>_Export.xlsx`) or all non-empty collections as separate sheets in `Complete_Admin_Export.xlsx`. Displays a warning banner if opened inside an iframe where downloads may be blocked.

## 7. PWA Install & Service Worker

1. `index.html` links `/manifest.json` (standalone mode, icons, quick-add & blogs shortcuts) and registers `/sw.js` on `window.load`.
2. `src/App.tsx` listens for `beforeinstallprompt` to expose an install trigger (`handleInstall`).
3. `public/sw.js` skips waiting, claims clients immediately, and serves a simple network-first fetch handler returning plain text `"Offline"` if network fetches fail.

## 8. Product & Interaction Analytics

- **PostHog**: `initPostHog()` runs in `src/main.tsx`. `MainApp` calls `analyticsEvents.pageView(location.pathname, { tab: currentTab })` on route/tab changes. Without a valid `phc_...` `VITE_POSTHOG_KEY`, PostHog runs as a safe no-op stub.
- **Firestore**: `logAnalyticsEvent` (`src/analytics.ts`) writes `view`, `like`, `tab_click`, and `copy` events to the `analytics` collection tagged with a `sessionStorage` session ID.
