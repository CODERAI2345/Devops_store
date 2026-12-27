# Scripts

Non-runtime utilities, debug scripts, and archived one-off patches moved out of the repository root to keep the project structure clean. None of these files are imported by the Vite frontend build (`src/`) or Express backend (`server.ts`).

## Folder Breakdown

| Folder | Contents | Run from |
| --- | --- | --- |
| `tools/` | Utility tools: `generate-icons.js` (generates PWA icons into `public/`), `match-category.js`, `animations.html` | Run from repo root (e.g., `node scripts/tools/generate-icons.js`) |
| `debug/` | Ad-hoc Firestore, GitHub, Instagram, and LinkedIn debug scripts (`test*.ts`, `test*.cjs`, `test*.js`) plus sample `db.json` | Run from repo root (e.g., `npx tsx scripts/debug/test-git.ts`) |
| `archive-patches/` | 145 historical one-off codemod/patch/fix/update/add scripts kept for git/reference history only | Reference only — do not re-run blindly |

> **Note:** Relative imports inside `scripts/archive-patches/add*.ts` and `scripts/debug/test-git.ts` were updated to point back to `../../firebase-applet-config.json` and `../../src/utils`. Scripts that call `fs.readFileSync("./firebase-applet-config.json")` or write to `public/` expect your working directory to be the repository root.
