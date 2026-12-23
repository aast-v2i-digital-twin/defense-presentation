# AI Workflow, Ownership Lanes & Approved Skills

All human contributors and AI coding agents (**Codex, AGY, Claude, Gemini, Copilot**) share the same skills, visual benchmark, and lane boundaries.

## Four Contributor Lanes

| Lane | Assigned directories under `src/sections/` | Research Review |
| --- | --- | --- |
| 1 | `introduction`, `camera`, `evaluation-camera` | Morsy |
| 2 | `consensus`, `protocols` | Ehab and Mark |
| 3 | `simulation`, `evaluation-network` | Abdallah |
| 4 | `dashboard-triggering`, `evaluation-omar`, `hardware`, `future-work` | Omar and Mahmoud |

---

## Mandatory Core Skills (Installed at Project Scope)

Every developer and AI agent MUST use these three core skills (already checked in under `.agents/skills/` — do not reinstall if working):

| Skill | Official Source | Install / Verify Command |
| --- | --- | --- |
| **LottieFiles Motion Design** (`1.0.0`) | `https://github.com/lottiefiles/motion-design-skill` | `npx skills add LottieFiles/motion-design-skill` |
| **Anthropic Frontend Design** | `https://github.com/anthropics/skills/tree/main/skills/frontend-design` | `npx skills add anthropics/skills --skill frontend-design` |
| **Motion AI Kit** (`14.5.0`) | `https://motion.dev/docs/ai-kit` | `npx motion-ai@14.5.0` |

Reproduce the pinned project-scope setup:
```sh
npx skills@1.12.1 install --frozen-lockfile --agent codex claude-code gemini-cli github-copilot
npx motion-ai@14.5.0
```

**Agent Discovery Note (AGY & unsupported installers):** Agents without direct CLI installer support (including AGY) read `AGENTS.md` and the repository-local `.agents/skills/<skill-name>/SKILL.md` files directly from the workspace root.

---

## Recommended Skill

- **Vercel React Best Practices** (`https://github.com/vercel-labs/agent-skills`):
  Use the skill installer to add the React best-practices skill when building reusable React components, `requestAnimationFrame` loops, or performance-sensitive SVG/Canvas animations.

---

## Optional Specialist Skills & Technologies (MAY)

Install only when a specific scene genuinely benefits; do not require all developers to install every optional tool, and obtain integrator approval before adding new shared npm dependencies:

- **GSAP** (`https://github.com/greensock/gsap-skills` · `npx skills add greensock/gsap-skills`) — for complex multi-track timelines when Motion for React is insufficient.
- **Remotion** (`https://github.com/remotion-dev/skills` · `npx skills add remotion-dev/skills`) — for standalone motion-graphics video renders and offline fallback clips.
- **Additional optional technologies:** Three.js / React Three Fiber, `model-viewer` (for 3D enclosure concepts), SVG & HTML5 Canvas, Lottie / dotLottie, Blender, FFmpeg, ECharts, and AI-generated original illustrations.

The shared visual and motion standard is **mandatory**; the underlying animation technology is flexible. Use [CONTRIBUTOR_PROMPT.md](CONTRIBUTOR_PROMPT.md) to launch a scoped AI task.
