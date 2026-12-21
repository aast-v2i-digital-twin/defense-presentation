# Contributing

Branch from the accepted cinematic reference commit. While the visual PR is under review, target `design/cinematic-visual-system` for section PRs.

```sh
git fetch origin
git switch -c section/my-assignment origin/design/cinematic-visual-system
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:build
npm run test:browser
```

Install Playwright Chromium once with `npx playwright install chromium`. To test an installed Microsoft Edge or Chrome instead, set `DEFENSE_BROWSER_CHANNEL` to `msedge` or `chrome`. Review the scene at 1920×1080, 1366×768 and narrow mobile. Test keyboard and reverse steps. A PR should name the scene IDs changed, the source claim references, the state of local assets, and the checks run. Ask a second contributor to review compatibility and the research owner to review claims before merge.

Set up the project skills from [AI Workflow](AI_WORKFLOW.md). If the source deck is available, restore local evidence via `python scripts/audit-pptx.py` before building. Keep screenshots containing rehearsal evidence in the ignored local QA directory.
