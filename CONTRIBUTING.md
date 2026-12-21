# Contributing to Secure Digital Twin Defense Presentation

All human contributors and AI coding tools (Codex, AGY, Claude, Gemini, Copilot) follow this workflow. Read [AGENTS.md](AGENTS.md), [docs/SCENE_GUIDE.md](docs/SCENE_GUIDE.md), and [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md) before making changes.

## Git Workflow

1. **Fetch and branch from the latest approved visual foundation** (currently `design/cinematic-visual-system` while section PRs are integrating):
   ```sh
   git fetch origin
   git switch -c section/<presenter>-<topic> origin/design/cinematic-visual-system
   ```
2. **Install dependencies** (requires Node.js `>=22.12`):
   ```sh
   npm ci
   ```
3. **Read your approved section spec:**
   - [docs/CONTENT_LOCK.md](docs/CONTENT_LOCK.md)
   - [docs/CONTENT_TRACEABILITY.md](docs/CONTENT_TRACEABILITY.md)
   - [docs/ASSET_INVENTORY.md](docs/ASSET_INVENTORY.md)
4. **Develop locally inside your owned `src/sections/<section>/` directory:**
   ```sh
   npm run dev           # Presenter / projector preview
   npm run dev:audience  # Audience mobile & interactive preview
   ```
5. **Run all required verification checks before opening a PR:**
   ```sh
   npm run typecheck
   npm run lint
   npm test
   npm run build
   npm run verify:build
   npm run test:browser
   ```
   *(Install Playwright Chromium once with `npx playwright install chromium`, or set `DEFENSE_BROWSER_CHANNEL=msedge` / `chrome`.)*
6. **Inspect rendered visuals:**
   - Capture screenshots and short motion previews of your actual scenes at `1920×1080`, `1366×768`, and `320×720` mobile.
   - Store QA captures containing local rehearsal evidence inside the gitignored `private/visual-qa/` directory.
   - Verify automatic playback, end-state hold, automatic replay, discreet projector controls, and reduced-motion mode.
7. **Open a Pull Request** targeting the active integration branch (`design/cinematic-visual-system`, never `main` directly). Include:
   - Scene IDs changed and source claim references.
   - Confirmation that all 6 checks passed.
   - Screenshots/preview notes for projector, mobile audience, and reduced motion.
8. **Merge only after** both technical/integration review and research-owner content approval.

## Developer Ownership Lanes

| Lane | Presenter(s) | Owned Directories (`src/sections/`) |
| --- | --- | --- |
| 1 | Morsy | `introduction`, `camera`, `evaluation-camera` |
| 2 | Ehab & Mark | `consensus`, `protocols` |
| 3 | Abdallah | `simulation`, `evaluation-network` |
| 4 | Omar & Mahmoud | `dashboard-triggering`, `evaluation-omar`, `hardware`, `future-work` |

Use [docs/CONTRIBUTOR_PROMPT.md](docs/CONTRIBUTOR_PROMPT.md) when delegating a section to an AI coding agent.
