# Secure Digital Twin — Graduation Defense Presentation

Cinematic, interactive, web-native AASTMT CCIT graduation defense presentation for vehicle-to-infrastructure (V2I) communication and AI-based accident detection. Reserves **36 minutes (2,160 s)** across eight sections.

## Four Environments at a Glance

1. **Individual developer preview:** `npm ci` → `npm run dev` (or `npm run dev:audience` for audience mode).
2. **Online team rehearsal:** Automated GitHub Pages deployment from `design/cinematic-visual-system` via `.github/workflows/ci.yml` (strict asset allowlist via `scripts/stage-rehearsal.mjs`; see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).
3. **Offline defense presentation:** `npm run build:presenter` → `npm run serve -- presenter 4173` → open `http://127.0.0.1:4173/#presenter/cover` and click **Open projector window** (press **F** for fullscreen).
4. **Public audience website:** Separate isolated build (`npm run build:audience`), manually published from `main` via `.github/workflows/audience-pages.yml` after content approval.

## Presenter Keyboard Shortcuts

| Key | Action |
| --- | --- |
| Right, Down, Space | Advance one step |
| Left, Up | Reverse one step |
| Page Down / Page Up | Jump directly between scenes |
| F | Toggle projector fullscreen |
| B | Toggle projector blackout |

## Verification Suite (Required Before PRs)

Requires Node.js `>=22.12`.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:build
npx playwright install chromium
npm run test:browser
```

## Contributor Documentation

- [AGENTS.md](AGENTS.md) — MUST / SHOULD / MAY / MUST NOT rules for humans & AI agents
- [CONTRIBUTING.md](CONTRIBUTING.md) — Git workflow, ownership lanes & PR checklist
- [docs/SCENE_GUIDE.md](docs/SCENE_GUIDE.md) — 12-step cinematic scene workflow & audience exhibit architecture
- [docs/CONTRIBUTOR_PROMPT.md](docs/CONTRIBUTOR_PROMPT.md) — Reusable AI implementation prompt
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) & [docs/MOTION_SYSTEM.md](docs/MOTION_SYSTEM.md) — Visual & motion standards
- [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md) — Mandatory, recommended, and optional skills
- [docs/CONTENT_LOCK.md](docs/CONTENT_LOCK.md), [docs/CONTENT_TRACEABILITY.md](docs/CONTENT_TRACEABILITY.md), [docs/ASSET_INVENTORY.md](docs/ASSET_INVENTORY.md) — Approved claims & evidence
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — All four environments & offline rehearsal setup
