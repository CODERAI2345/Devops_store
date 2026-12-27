# DevOps Store (Central Hub)

A full-stack Progressive Web App (PWA) for curating, categorizing, searching, and tracking DevOps & Cloud learning resources across 14 content types—backed by Firebase Firestore, an Express metadata-scraping server, and PostHog product analytics.

> **Note:** In `index.html` and `metadata.json`, the app is also titled **Central Hub**. Both names refer to the same project.

## Documentation Index

| Document | Purpose |
| --- | --- |
| [DESIGN.md](./docs/DESIGN.md) | Unified Obsidian × Alabaster design tokens, typography, components, and Home/Feed parity |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System diagram, layer responsibilities, routing, data model, caching, and design system |
| [APIS.md](./docs/APIS.md) | Express API endpoints, query params, response payloads, error codes, and frontend callers |
| [WORKFLOWS.md](./docs/WORKFLOWS.md) | End-to-end flows for link ingestion, sync, email access, Reels feed, admin, and exports |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Local, server, and Vercel deployment notes, environment variables, and PWA setup |
| [SECURITY.md](./docs/SECURITY.md) | Current security posture, known gaps in `firestore.rules`/auth/proxy, and hardening plan |
| [CONTRIBUTING.md](./docs/CONTRIBUTING.md) | Dev setup, coding conventions, adding new content types, and repository hygiene |

## Key Features

- **14 Curated Content Types**: YouTube Videos (`yt`), YouTube Shorts (`ys`), YouTube Playlists (`ypl`), LinkedIn Posts (`lp`), LinkedIn Profiles (`li`), Blogs (`blog`), Job/HR Emails (`email`), X/Twitter Posts (`tw`), GitHub Repos (`git`), Instagram Reels (`ig`), Instagram Posts (`igp`), Threads Posts (`th`), Web Resources (`web`), and Hands-on Labs (`lab`).
- **Automatic URL Classification & Metadata Scraping**: Classifies pasted URLs in `src/utils.ts` and enriches YouTube, Threads, Web, and Lab items via `server.ts`.
- **Real-Time Cloud Sync + Instant Cache**: Subscribes to Firestore `public_items` with persistent multi-tab cache, optimistic UI updates, rollback on failure, and `localStorage` snapshotting.
- **Threads Media Carousel & Image Proxy**: Extracts multi-image/video carousels and proxies images through `/api/image-proxy` with automatic re-scraping on expired Meta CDN `403` signatures.
- **Mobile-First Reels Feed**: Full-screen vertical swipe feed (`ReelsVideoFeedModal`) for `ig`, `igp`, `ys`, and `yt` items, automatically disabled on desktop viewports (`>= 768px`).
- **Email-Based Learning Workspace**: Passwordless email entry (no passwords stored) with per-email completion progress and bookmarks at `/dashboard`.
- **Admin Console (`/admin/*`) & Excel Export (`/admin/export`)**: Overview metrics, link management, user list, activity feed, content analytics, access logs, settings, and `.xlsx` export of single or all collections.
- **PWA Support**: Web app manifest (`public/manifest.json`), icons, shortcuts, and minimal network-first service worker (`public/sw.js`).
- **Analytics**: Dual tracking via Firestore (`analytics`, `activity_logs`, `access_logs`) and PostHog (`src/lib/posthog.ts`).

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, TypeScript 5.8, Vite 6, React Router 6, Tailwind CSS 4, `lucide-react`, `motion`, `embla-carousel-react` |
| Backend | Node.js, Express 4 (`server.ts`), `tsx` for TypeScript execution in dev |
| Database | Firebase 12 (Cloud Firestore with `persistentLocalCache`) |
| Analytics | PostHog (`posthog-js`) + Firestore event collections |
| Export | SheetJS (`xlsx`) for client-side Excel generation |
| Testing | Vitest 5, jsdom, `@testing-library/react` |

## Quick Start

### 1. Prerequisites

- Node.js (v20+ recommended)
- npm (or Bun; `bun.lock` and `package-lock.json` are both present)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and fill in your values (see [DEPLOYMENT.md](./docs/DEPLOYMENT.md#environment-variables) for details):

```bash
cp .env.example .env
```

Firebase client configuration is read directly from `firebase-applet-config.json`.

### 4. Start the Development Server

```bash
npm run dev
```

This runs `tsx server.ts`, which starts Express on `http://localhost:3000`, mounts the `/api/*` endpoints, and attaches Vite in middleware mode with HMR.

## npm Scripts

| Command | Script | Description |
| --- | --- | --- |
| `npm run dev` | `tsx server.ts` | Start full-stack dev server (Express API + Vite HMR) on port `3000` |
| `npm run start` | `node server.ts` | Production start script (see note in [DEPLOYMENT.md](./docs/DEPLOYMENT.md)) |
| `npm run build` | `vite build` | Build frontend bundle into `dist/` with vendor chunk splitting |
| `npm run preview` | `vite preview` | Preview static `dist/` build (does **not** run Express `/api/*` routes) |
| `npm run clean` | `rm -rf dist` | Remove the production build output directory |
| `npm run lint` | `tsc --noEmit` | Type-check the codebase without emitting files |
| `npm test` | `vitest run` | Run Vitest unit tests once (`passWithNoTests: true`) |
| `npm run test:watch` | `vitest` | Run Vitest in watch mode |

## Project Structure

```text
Devops_store/
├── server.ts                  # Express backend: API endpoints + Vite/static serving
├── index.html                 # HTML entry point, meta tags, manifest, SW registration
├── vite.config.ts             # Vite build config, manual chunks, Vitest config
├── tsconfig.json              # TypeScript config (ES2022, bundler resolution, noEmit)
├── vercel.json                # Static SPA rewrite rule for Vercel
├── package.json               # Dependencies and scripts
├── metadata.json              # App metadata (Central Hub / Gemini capability flag)
├── firebase-blueprint.json    # Formal Firestore entity & collection schema
├── firebase-applet-config.json# Firebase client initialization config
├── firestore.rules            # Firestore security rules
├── .env.example               # Environment variable template
├── public/
│   ├── manifest.json          # PWA manifest (shortcuts, icons, standalone mode)
│   ├── sw.js                  # Minimal network-first service worker
│   ├── icon.svg, icon-*.png   # App icons
│   ├── images/                # Dashboard showcase & icon images (7 files)
│   └── assets/aistudio/       # Exported AI Studio screenshots & screen recording (23 files)
├── src/
│   ├── main.tsx               # App bootstrap, PostHog init, ErrorBoundary, AuthProvider
│   ├── App.tsx                # Router, feed UI, search/filter, add/edit/enrich handlers
│   ├── types.ts               # TypeScript models for all 14 HubItem types & user/log types
│   ├── utils.ts               # URL classifiers, ID extractors, embed URL helpers
│   ├── firebase.ts            # Firestore initialization with persistent multi-tab cache
│   ├── analytics.ts           # Firestore `analytics` event logger
│   ├── posthog.ts             # Legacy PostHog wrapper (unused by main.tsx)
│   ├── index.css              # Tailwind v4 theme tokens, scrollbars, animations
│   ├── setupTests.ts          # Vitest setup
│   ├── context/AuthContext.tsx# Email-based access, progress & bookmark state
│   ├── contexts/AuthContext.tsx # Re-export shim pointing to context/AuthContext.tsx
│   ├── data/seedThreads.ts    # Fallback seed data for Threads posts
│   ├── hooks/useCentralHub.ts # Real-time Firestore listener, cache & CRUD operations
│   ├── lib/
│   │   ├── adminAnalytics.ts  # Admin allowlist & Firestore log/user queries
│   │   └── posthog.ts         # Active PostHog client with key validation & stub mode
│   ├── utils/authShadow.ts    # Legacy mobile-number-to-shadow-email helper
│   └── components/
│       ├── LandingPage.tsx    # Marketing / entry landing page
│       ├── Cards.tsx          # Cards for YT, YPL, YS, LI, LP, Blog, Email, IG, TH, Git, Web, Lab
│       ├── TWCard.tsx         # Dedicated X/Twitter card component
│       ├── Modal.tsx          # Detail / edit / enrichment modal
│       ├── InstagramModal.tsx # Instagram post/reel modal
│       ├── ThreadsModal.tsx   # Threads detail modal
│       ├── ThreadsMediaCarousel.tsx # Carousel with proxy & auto-refresh on failure
│       ├── ReelsVideoFeedModal.tsx  # Mobile-only vertical Reels/Shorts/YT feed
│       ├── UserDashboard.tsx  # Learner progress & bookmarks dashboard
│       ├── AdminExport.tsx    # Standalone `/admin/export` Excel export page
│       ├── EmailAccessModal.tsx / EmailBadge.tsx
│       ├── DevOpsAnimations.tsx / PipelineAnimation.tsx / AwsIcons.tsx / LogoIcon.tsx
│       ├── ErrorBoundary.tsx / AnalyticsDashboard.tsx / Dashboard.tsx
│       └── admin/             # AdminLayout, Overview, Users, Activity, Content, AccessLogs, Settings
├── docs/                      # Design, architecture, API, workflow, deploy, security & contributing docs
└── scripts/                   # Non-runtime utility, debug & archived patch scripts
    ├── tools/                 # Icon generator, category helper, animations playground
    ├── debug/                 # Ad-hoc DB/scraper test scripts & sample db.json
    └── archive-patches/       # Historical one-off codemod/patch scripts
```

## Important Caveats

1. **Open Firestore Rules**: `firestore.rules` currently allows public read/write/delete on most collections (`if true`). Review [SECURITY.md](./docs/SECURITY.md) before exposing to untrusted production traffic.
2. **Client-Side Admin Gate**: Admin access is determined by a hardcoded email allowlist (`kailashee042@gmail.com`) without Firebase Auth password/OAuth verification.
3. **Vercel Static Rewrite**: `vercel.json` rewrites all routes to `/index.html`, so Express API routes in `server.ts` will not execute on a static-only Vercel deployment.
4. **Archived Scripts**: Historical one-off patch/fix/test scripts are kept under `scripts/archive-patches/` and `scripts/debug/` (outside the runtime build). See [scripts/README.md](./scripts/README.md).
