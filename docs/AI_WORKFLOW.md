# Four contributor lanes

| Lane | Assigned directories under src/sections | Research review |
| --- | --- | --- |
| 1 | introduction, camera, evaluation-camera | Morsy |
| 2 | consensus, protocols | Ehab and Mark |
| 3 | simulation, evaluation-network | Abdallah |
| 4 | dashboard-triggering, evaluation-omar, hardware, future-work | Omar and Mahmoud |

Read AGENTS.md and the design, motion and content docs before editing. Use a fresh section branch and coordinate changes outside the listed folders through the integrator. Keep performance values, evidence labels and 36-minute schedule intact. A PR should report projector screenshots, mobile behavior, reduced-motion checks and content-owner review.

## Reproduce the project skill setup

```sh
npx skills@1.12.1 install --frozen-lockfile --agent codex claude-code gemini-cli github-copilot
npx motion-ai@14.5.0
```

Select Project and the four supported agents in the Motion AI Kit CLI. This installs the free hosted Motion MCP for authoring. The Windows non-interactive installation used the same kit’s project-scope writeSkills and configureMcp functions. The tools stay outside production bundles. Launch AGY 1.6.1 with `agy` from the repository root. It discovers `AGENTS.md` and the shared `.agents/skills/` files.

| Skill | Version or lock |
| --- | --- |
| LottieFiles Motion Design | 1.0.0, upstream d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb |
| Anthropic Frontend Design | Upstream c82f95bc9d46711013adb11f692bcd915f559ce0, no release version in skill metadata |
| Motion AI Kit | CLI 14.5.0, free hosted skills via project MCP |

The two repository skills can also be installed with `npx skills add LottieFiles/motion-design-skill` and `npx skills add anthropics/skills --skill frontend-design`, selecting project scope. The checked-in skills lock pins the audited revisions.

## Example assignments

- Lane 1. Rehearse the opening story and two-frame camera workflow. Leave provisional labels in place until Morsy approves. Preserve the three missed clip scores.
- Lane 2. Refine the shared road viewpoints and reversible RSU vote examples. Walk through credential checks and immediate camera warnings before consensus.
- Lane 3. Rehearse the native V1 explanation and authentic local playback. Keep plot annotations tied to source figures and reported limits.
- Lane 4. Refine the forecast timeline, signal progression and original enclosure exhibit. Check the six future-work directions and four limitations against the content lock.
