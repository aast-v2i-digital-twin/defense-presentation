# Deployment & Rehearsal Guide

This repository supports **four distinct environments**. Never mix private rehearsal evidence, speaker notes, or presenter controls into public audience deployments.

---

## 1. Individual Developer Preview

For local section development (Node.js `>=22.12`):

```sh
npm ci
npm run dev           # Presenter / projector hot-reload preview
npm run dev:audience  # Audience mobile & interactive preview
```

Before opening any PR, run all six required checks:

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:build
npm run test:browser
```

---

## 2. Online Team Rehearsal (GitHub Pages + GitHub Actions)

The repository includes an automated GitHub Pages rehearsal workflow in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).

- **Trigger:** Pushes to `design/cinematic-visual-system` run `typecheck`, `lint`, `test`, `build`, and `verify:build`, then stage `dist/presenter` via `scripts/stage-rehearsal.mjs` and deploy it to the `github-pages` environment.
- **Required GitHub repository configuration:**
  - **Settings → Pages → Build and deployment → Source:** `GitHub Actions`
  - **Settings → Environments → `github-pages` → Deployment branches and tags:** Allow `design/cinematic-visual-system` (in addition to `main` for the audience workflow)
- **Access & Privacy Rules:**
  - Never commit tokens, `.env` files, or secrets.
  - GitHub Pages sites on standard repositories are publicly accessible (private GitHub Pages requires GitHub Enterprise).
  - Hosted online rehearsals use `scripts/stage-rehearsal.mjs`'s strict allowlist and include only the presenter interface, code, local fonts, approved road illustration, and exact logos — **never** unapproved private recordings or private speaker notes. Scenes requiring local recordings show clean rehearsal placeholders when hosted online.
  - This workflow shares the repository's `github-pages` environment with [`.github/workflows/audience-pages.yml`](../.github/workflows/audience-pages.yml); manually publishing the approved audience build from `main` will replace the hosted Pages site.

---

## 3. Offline Defense Presentation (Live Projector + Presenter Console)

Install and build while online, stage local approved media (`python scripts/audit-pptx.py` when the source PPTX is present locally), then rehearse fully disconnected:

```sh
npm run build:presenter
npm run serve -- presenter 4173
```

- Open `http://127.0.0.1:4173/#presenter/cover` and click **Open projector window** (`http://127.0.0.1:4173/#projector/cover`).
- Move the projector window to the 16:9 screen and press **F** (fullscreen). Both windows must share the same browser profile, hostname, and port for `BroadcastChannel` synchronization.
- `scripts/serve.mjs` runs locally on Node.js with HTTP byte-range support (`206 Partial Content`) for `evidence/v1-recording.mp4` and local demo videos.
- **Portability:** Copy `dist/presenter` and `scripts/serve.mjs` (keeping relative paths) to the defense laptop. Import/export private speaker notes via `private/notes.private.json` (stored only in browser `localStorage`; never synced over `BroadcastChannel` or bundled into builds).

---

## 4. Public Audience Website (Invitation Entry Point + Unified Exhibition)

The permanent public entry point is the invitation website at `https://aast-v2i-digital-twin.github.io/digital-twin/` (`aast-v2i-digital-twin/digital-twin`, branch `invitation`).

The audience build (`npm run build:audience` → `dist/audience`) is a separate entry point containing **only** reviewed public assets (exact logos, local WOFF2 fonts, approved illustrations) and zero presenter code, speaker notes, or `evidence/` binaries (enforced by `npm run verify:build`).

- **Integrating into the invitation website:** Run `npm run build && npm run verify:build && npm run sync:invitation` to stage `dist/audience/` into `../digital-twin/exhibition/`, then commit and push the `invitation` branch of `aast-v2i-digital-twin/digital-twin` so the unified exhibition is served at `https://aast-v2i-digital-twin.github.io/digital-twin/exhibition/`.
- **Local audience verification:** `npm run serve -- audience 4174` → `http://127.0.0.1:4174/`.
