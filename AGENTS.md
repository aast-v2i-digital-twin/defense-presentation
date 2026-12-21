# Defense presentation contributor instructions

These instructions apply to human contributors and all AI coding tools, including Codex, AGY, Claude, Gemini and Copilot.

- Read this file, [Design System](docs/DESIGN_SYSTEM.md), [Scene Contract](docs/SCENE_CONTRACT.md), [Motion System](docs/MOTION_SYSTEM.md), [Content Lock](docs/CONTENT_LOCK.md) and [Content Traceability](docs/CONTENT_TRACEABILITY.md) before editing.
- Apply the project Motion Design, Frontend Design and Motion AI Kit skills to visual scenes. Use the setup in [AI Workflow](docs/AI_WORKFLOW.md). AGY can read the shared `.agents/skills/` copies directly.
- Use a separate Git branch per assignment and edit only the assigned directories under `src/sections/`. Ask the integrator to handle registry wiring, shared assets and changes outside the assignment.
- Reuse SceneFrame, the institutional branding and shared visuals. Preserve global tokens and the presentation engine. Coordinate global dependency changes with the integrator before adding them.
- Preserve approved technical claims, values, caveats, speaker allocations and exact original logos. Label concepts, illustrative signals and pending material.
- Use the [asset inventory](docs/ASSET_INVENTORY.md) and scoped rehearsal allowlist. Keep the source deck, notes, credentials and unapproved source media outside version control and hosted builds.
- Run the checks in [Contributing](docs/CONTRIBUTING.md) before opening a PR. Merge after compatibility and content review.
- Validated updates to the cinematic integration branch go to the protected rehearsal deployment described in [Deployment](docs/DEPLOYMENT.md). Public audience publishing remains a separate reviewed release.
