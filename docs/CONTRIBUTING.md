# Contributing

Thanks for contributing to **DevOps Store (Central Hub)**! This guide covers local setup, conventions, common change checklists, and repository hygiene.

## Getting Started

1. Fork/clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure any needed keys (PostHog is optional—it safely runs in stub mode when unconfigured).
3. Start the full-stack dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. Before submitting changes, run type-checking, tests, and a production build:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Branch & PR Workflow

1. Create a descriptive feature or fix branch off `main` (e.g., `feat/lab-filters`, `fix/threads-carousel`).
2. Keep commits focused and use Conventional Commit prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
3. Do **not** commit `.env`, API keys, service account credentials, or temporary patch scripts.
4. Keep PRs small and explain:
   - What changed and why
   - Any Firestore schema/rule impact
   - How you verified the change (and screenshots/mobile viewport checks for UI updates)

## Coding Conventions

- **TypeScript**: Run `npm run lint` (`tsc --noEmit`). Note `tsconfig.json` uses `ES2022`, `bundler` module resolution, `react-jsx`, and `allowImportingTsExtensions`.
- **Styling**: Tailwind CSS v4 with theme tokens in `src/index.css`. Use the sage/forest/evergreen palette (`#F3F6F1`, `#0E1F18`, `#0B6B4A`, `#A3F069`) for main library screens.
- **Imports**:
  - Import auth hooks/provider from `src/context/AuthContext.tsx` (avoid the `src/contexts/AuthContext.tsx` re-export shim).
  - Import PostHog helpers from `src/lib/posthog.ts` (do **not** use the legacy `src/posthog.ts`).
- **Firestore writes**: Always strip `undefined` values before calling `setDoc`/`updateDoc` (see `sanitizeForFirestore` in `src/hooks/useCentralHub.ts`).
- **Mobile-first behavior**: The vertical Reels feed (`ReelsVideoFeedModal`) is intentionally mobile-only (`< 768px`). Preserve the resize guard in `src/App.tsx`.
- **Avoid bloating monoliths**: `src/App.tsx` (3,051 lines) and `src/components/Cards.tsx` (1,551 lines) are already large. Extract new self-contained features into dedicated files under `src/components/`, `src/hooks/`, or `src/lib/`.

## Checklist: Adding a New Content Type

1. **`src/types.ts`**: Add the type key to `ItemType`, define a `<Name>Item extends BaseItem` interface, include it in `HubItem`, and add an array property to `HubDB`.
2. **`src/utils.ts`**: Extend `classifyUrl()` (and add any URL/ID extraction helper).
3. **`src/hooks/useCentralHub.ts`**: Initialize the empty array in `getInitialDb()` and the `onSnapshot` reducer.
4. **`firestore.rules` & `firebase-blueprint.json`**: Add the type key to the `isValidItem()` enum and schema definition.
5. **UI & Metadata**:
   - Add card metadata (`GLOBAL_SECTION_META`) and rendering case in `src/App.tsx`.
   - Create/export the card component in `src/components/Cards.tsx` (or a new component file).
   - Add modal rendering/editing support in `src/components/Modal.tsx`.
   - Add the collection label to `COLLECTION_MAP` in `src/components/AdminExport.tsx`.
   - Update [APIS.md](./APIS.md) if adding or changing a scraper endpoint in `server.ts`.

## Repository Hygiene

- Historical one-off scripts are organized under `scripts/archive-patches/` and `scripts/debug/` (see [scripts/README.md](../scripts/README.md)). Do not add new one-off patch scripts to the repo root—edit source files directly.
- If cleaning up legacy files (`src/posthog.ts`, `src/contexts/AuthContext.tsx`, `src/utils/authShadow.ts`, or root scripts), do so in a dedicated `chore:` PR with a full `npm run build` check.
- `package-lock.json` is tracked; avoid mixing `bun.lock` and `package-lock.json` changes unintentionally in the same PR.

## Testing

Vitest is configured inside `vite.config.ts` (`environment: 'jsdom'`, `setupFiles: './src/setupTests.ts'`, `passWithNoTests: true`).

- Run once: `npm test`
- Watch mode: `npm run test:watch`
- Place new unit tests next to source files as `*.test.ts(x)` (for example, testing URL classifiers in `src/utils.ts`).
