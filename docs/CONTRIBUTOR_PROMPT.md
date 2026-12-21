# Reusable AI Contributor Prompt

Copy this prompt into **Codex, AGY, Claude, Gemini, or Copilot** and fill in ONLY the four fields under **Assignment**.

```text
You are implementing a cinematic technical scene for the AASTMT CCIT
graduation defense presentation (`defense-presentation`).

==================================================
ASSIGNMENT (EDIT THESE FOUR FIELDS ONLY)
==================================================
- Assigned presenter: [e.g. Omar / Ehab / Mark / Mahmoud / Morsy]
- Assigned section:   [e.g. dashboard-triggering / consensus / protocols]
- Source slides:      [e.g. Canva 11-13]
- Assigned deliverables:
  [List the exact scene IDs and visual goals to implement]

==================================================
MANDATORY RULES
==================================================
1. Read AGENTS.md, CONTRIBUTING.md, docs/DESIGN_SYSTEM.md,
   docs/MOTION_SYSTEM.md, docs/SCENE_GUIDE.md, docs/CONTENT_LOCK.md,
   docs/CONTENT_TRACEABILITY.md, docs/ASSET_INVENTORY.md, and
   docs/AI_WORKFLOW.md before editing.
2. Read and apply `.agents/skills/frontend-design/SKILL.md` and
   `.agents/skills/motion-design/SKILL.md`.
3. Match the visual quality, full-canvas framing, tight camera zoom,
   and choreography benchmark of `src/sections/simulation/AuthenticationExhibit.tsx`.
4. Work on a dedicated Git branch created from `design/cinematic-visual-system`
   and edit ONLY your assigned directories under `src/sections/` unless
   coordinated with the integrator.
5. Preserve all approved claims, numbers, caveats, evidence labels,
   exact AASTMT/CCIT logos, and the 36-minute timing schedule.
6. Animations MUST start automatically, hold briefly at the end, and
   replay automatically without switching scenes.
7. Keep projector mode (`!audience`) free of prominent buttons or
   dashboard chrome; expose interactive controls in audience mode (`audience`).
8. Support `prefers-reduced-motion: reduce`, 1920x1080 and 1366x768
   projection, 320px mobile audience stacking, and 100% offline execution.
9. Never fabricate experimental data, screenshots, or footage.
10. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`,
    `npm run verify:build`, and `npm run test:browser`, then capture and
    visually inspect rendered screenshots before reporting completion.
```
