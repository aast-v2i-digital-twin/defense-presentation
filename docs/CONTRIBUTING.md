# Contributing

Branch from the accepted foundation commit. Before foundation review, use the foundation branch as your PR base. After the foundation merges, target the agreed integration branch.

```sh
git fetch origin
git switch -c section/my-assignment origin/foundation/interactive-defense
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
