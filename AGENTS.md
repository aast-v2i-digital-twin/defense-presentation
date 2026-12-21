# Defense presentation contributor instructions

These instructions apply to all human developers and AI coding agents — including **Codex, AGY, Claude, Gemini, and Copilot**.

Read this file, [Design System](docs/DESIGN_SYSTEM.md), [Motion System](docs/MOTION_SYSTEM.md), [Scene Guide](docs/SCENE_GUIDE.md), [Scene Contract](docs/SCENE_CONTRACT.md), [Content Lock](docs/CONTENT_LOCK.md), [Content Traceability](docs/CONTENT_TRACEABILITY.md), [Asset Inventory](docs/ASSET_INVENTORY.md), and [AI Workflow](docs/AI_WORKFLOW.md) before editing.

**Visual Quality Benchmark:** Abdallah's native V1 authentication film (`src/sections/simulation/AuthenticationExhibit.tsx`) is the approved visual, framing, and choreography benchmark for the entire presentation.

---

## MUST (Non-Negotiable Requirements)

1. **Preserve approved content:** Keep every presenter's approved technical claims, numerical values, caveats, and speaker allocations from [docs/CONTENT_LOCK.md](docs/CONTENT_LOCK.md).
2. **Preserve the 36-minute schedule:** Total presentation time is 2,160 seconds across eight sections. Do not alter section or speaker budgets.
3. **Preserve exact institutional logos:** Keep `public/branding/aast-logo.png` and `public/branding/ccit-logo.png` byte-identical and render them through `UniversityBranding`.
4. **Follow the institutional identity:** Use the approved navy, gold, and cyan tokens (`src/design/tokens.css`) and local Cinzel, Montserrat, and Cormorant Garamond fonts.
5. **Apply shared design skills:** Read and apply `.agents/skills/frontend-design/SKILL.md` and `.agents/skills/motion-design/SKILL.md` (plus Motion AI Kit) to every visual scene.
6. **Match the cinematic benchmark:** Prefer full-canvas choreographed native animations over static text slides or split-screen box-and-arrow diagrams.
7. **Support automatic playback and replay:** Native technical animations MUST start automatically on scene/step entry, hold the final state briefly, and replay automatically without auto-advancing scenes.
8. **Keep projector mode clean:** Hide or make playback/interactive controls extremely discreet in projector mode (`!audience`). Reserve full interactive controls for audience mode (`audience`).
9. **Guarantee 16:9 projector legibility:** Verify scenes at `1920×1080` and `1366×768` with no footer overlap or text overflow, and responsive stacking on mobile audience (`320×720`).
10. **Preserve 100% offline operation:** Zero remote runtime requests (`fonts.googleapis.com`, CDNs, external APIs, or remote media).
11. **Protect scientific integrity:** Use real experimental evidence and approved measurements. Clearly distinguish `measured`, `illustrative`, `concept`, and `pending` material.
12. **Use the existing engine and registry:** Register scenes via typed section `scenes.ts` files and `SceneFrame`.
13. **Respect ownership boundaries:** Edit only your assigned directories under `src/sections/` on a dedicated branch. Coordinate shared registry, CSS, or dependency changes with the integrator.
14. **Inspect actual rendered output:** Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run verify:build`, and `npm run test:browser`, and capture actual screenshots/previews before opening a PR.

---

## SHOULD (Strongly Recommended Practices)

- Follow the 12-step workflow in [docs/SCENE_GUIDE.md](docs/SCENE_GUIDE.md) for every new or redesigned scene.
- Use tight, purposeful camera framing so key vehicles, packets, signals, and verification steps fill the projected screen cleanly.
- Maintain object continuity across consecutive scenes (e.g., the same vehicle, credential, and packet persisting across Mark's protocol scenes).
- Use the Vercel React Best Practices skill for performance-sensitive React animation hooks and SVG/Canvas rendering.
- Respect `prefers-reduced-motion: reduce` by rendering clear static keyframe states with full information preserved.

---

## MAY (Optional Creative Techniques)

Developers MAY choose the simplest appropriate technology for their scene:
- Motion for React (`motion/react`), CSS animations, SVG, HTML5 Canvas, or ECharts (already installed).
- GSAP (when complex multi-track timeline choreography justifies it), Three.js / `model-viewer` (for 3D hardware), Lottie / dotLottie, Remotion (for offline rendered video fallbacks), or AI-generated original illustrations.
- Separate audience-only interactive exhibits (kept strictly outside projected slides).

Adding any new shared npm dependency requires integrator approval first.

---

## MUST NOT (Prohibited Changes & Practices)

- **MUST NOT** rebuild the shared presentation engine independently or break `PresentationSync` / keyboard shortcuts.
- **MUST NOT** change global design tokens (`src/design/tokens.css`) without team approval.
- **MUST NOT** modify another developer's section without coordination.
- **MUST NOT** introduce a different design identity or SaaS-dashboard aesthetic.
- **MUST NOT** fabricate experimental data, screenshots, or implementation footage.
- **MUST NOT** present conceptual hardware as manufactured hardware or the proposed dashboard as a completed product.
- **MUST NOT** add remote runtime assets requiring internet access.
- **MUST NOT** commit private speaker notes, credentials, source PPTX files, or unapproved recordings.
- **MUST NOT** omit or simplify away approved technical claims.
- **MUST NOT** push directly to `main`.
