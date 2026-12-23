# Contributing

See the root [CONTRIBUTING.md](../CONTRIBUTING.md), [AGENTS.md](../AGENTS.md), [SCENE_GUIDE.md](SCENE_GUIDE.md), [AI_WORKFLOW.md](AI_WORKFLOW.md), and [CONTRIBUTOR_PROMPT.md](CONTRIBUTOR_PROMPT.md) for the complete Git workflow, mandatory rules, approved skills, and verification commands.

Quick check suite before opening a PR against `design/cinematic-visual-system`:

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:build
npm run test:browser
```
