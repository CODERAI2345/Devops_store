# Deployment Guide

This guide covers environment configuration, building, hosting options, Firebase setup, and PWA considerations for **DevOps Store (Central Hub)**.

## Environment Variables

From `.env.example`:

| Variable | Purpose | Notes |
| --- | --- | --- |
| `VITE_POSTHOG_KEY` | PostHog project API key (`phc_...`) | Optional; invalid/placeholder keys automatically trigger safe stub mode |
| `VITE_POSTHOG_HOST` | PostHog ingest host | Defaults to `https://us.i.posthog.com` |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key | Currently loaded at runtime from `firebase-applet-config.json` (not `import.meta.env`) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | See `firebase-applet-config.json` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | See `firebase-applet-config.json` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | See `firebase-applet-config.json` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID | See `firebase-applet-config.json` |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | See `firebase-applet-config.json` |
| `VITE_FIREBASE_DATABASE_ID` | Firestore named database ID | Passed as 3rd arg to `initializeFirestore()` in `src/firebase.ts` |
| `VITE_ADMIN_EMAIL` | Listed in `.env.example` | Not currently read by `adminAnalytics.ts` (which uses hardcoded `ADMIN_EMAILS`) |
| `VITE_ADMIN_PASSWORD` | Listed in `.env.example` | Legacy; password login was removed in commit `b6b7cd5` |
| `APP_URL` | Public hosting URL | e.g., `https://devopsstore.online` |
| `GEMINI_API_KEY` | Injected via `vite.config.ts` `define` | Kept for compatibility; Gemini client import was removed from `src/App.tsx` |

> **Firebase config note:** `src/firebase.ts` imports `../firebase-applet-config.json` directly rather than reading `VITE_FIREBASE_*` environment variables. To switch Firebase projects, update `firebase-applet-config.json` or refactor `src/firebase.ts` to read `import.meta.env`.

## Build & Production Checks

```bash
npm run lint     # Type-check with tsc --noEmit
npm test         # Run Vitest test suite
npm run build    # Output production SPA bundle to dist/
```

Vite outputs manual vendor chunks (`vendor-react`, `vendor-motion`, `vendor-icons`, `vendor-firebase`, `vendor-utils`) configured in `vite.config.ts`.

## Hosting Options

### Option A: Full-Stack Node Hosting (Recommended for current codebase)

Because the app relies on Express API routes in `server.ts` (`/api/threads-meta`, `/api/image-proxy`, `/api/scrape-meta`, `/api/youtube-meta`), deploy to a Node runtime (e.g., Render, Railway, Fly.io, Cloud Run, or a VPS):

```bash
npm ci
npm run build
NODE_ENV=production npx tsx server.ts
```

Important notes about `server.ts`:
- `package.json` defines `"start": "node server.ts"`. On Node versions without native TypeScript execution enabled, use `npx tsx server.ts` or compile `server.ts` to JS first.
- `server.ts` currently hardcodes `const PORT = 3000;`. If your host injects `process.env.PORT`, update `server.ts` to read `Number(process.env.PORT) || 3000`.
- The in-memory metadata cache (`metaCache`) lives per process and resets on restart/deploy.

### Option B: Static Hosting / Vercel (`vercel.json`)

The repo includes:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Important caveat:** A static Vercel deployment with this `vercel.json` serves the SPA, Firestore sync, and client-side features, **but `/api/*` requests will be rewritten to `index.html` and fail** (affecting YouTube playlist metadata fetching, Threads scraping, Meta image proxying/auto-healing, and Web/Lab scraping). To deploy full functionality on Vercel:
1. Port the 4 endpoints from `server.ts` into Vercel Serverless Functions under `api/`, **or**
2. Host `server.ts` separately and proxy `/api/*` routes to it in `vercel.json`.

## Firebase & Firestore Deployment

1. Ensure the Firestore database ID matches `firebase-applet-config.json` (`firestoreDatabaseId`).
2. Before going live publicly, tighten [firestore.rules](../firestore.rules) (see [SECURITY.md](./SECURITY.md)) and deploy rules via Firebase CLI:
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```
3. Maintain indexes for `public_items` (`ts desc`), `activity_logs` (`created_at desc`), and `access_logs` (`login_time desc`) if Firestore prompts for them.

## PostHog Setup

1. Create a project in PostHog (US or EU cloud).
2. Set `VITE_POSTHOG_KEY` (starts with `phc_`) and `VITE_POSTHOG_HOST` before running `npm run build` (Vite embeds `VITE_*` variables at build time).
3. If omitted or set to a placeholder, `src/lib/posthog.ts` automatically runs in no-op stub mode.

## PWA & Service Worker

- `public/manifest.json` configures standalone mode, theme color (`#0B0F19`), icons (`/icon-192.png`, `/icon-512.png`), and start URL (`/admin/dashboard?source=pwa`).
- `public/sw.js` is a minimal network-first pass-through service worker that responds with `"Offline"` if a fetch fails. It does not cache static assets for offline use.
- **Note:** `index.html` always registers `/sw.js` on load. Remember to hard-refresh or unregister old workers if modifying `sw.js`.
