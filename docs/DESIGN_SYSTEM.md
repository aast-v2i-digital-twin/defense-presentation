# Design System

## Institutional Foundation (MUST)

- **Logos:** `public/branding/aast-logo.png` and `public/branding/ccit-logo.png` come verbatim from the invitation source (`c219044e097f3d111784291eca684e62917ef132`). Preserve both files byte-for-byte and render them through `UniversityBranding` at intrinsic proportions.
- **Palette (`src/design/tokens.css`):**
  - Background: Navy (`#0B1730`, `#0F1F3F`) and Ink (`#071022`).
  - Institutional & emphasis: Gold (`#D4AF5A`, `#F3D98B`, `#A8823A`).
  - Data, telemetry & processing: Cyan (`#5CE1FF`).
  - Semantic outcomes: Green (`#7DE0A8`) for accepted/confirmed, Red (`#FF7988`) for rejected/incidents/tampering, Amber (`#FFC079`) for warnings, thresholds, or unresolved states. Always accompany color with text or geometry.
- **Typography (local WOFF2, offline):**
  - `Cinzel` — cover and scene display headings.
  - `Montserrat` — technical labels, captions, and diagram text (sentence case; avoid unnecessary all-caps eyebrows).
  - `Cormorant Garamond` — selective introductory subtitles.
  - System monospace (`var(--font-mono)`) — numerical indicators, timecodes, and protocol tags.

## Visual Benchmark & Composition (MUST / SHOULD)

- **Quality Benchmark:** Abdallah's V1 authentication film (`src/sections/simulation/AuthenticationExhibit.tsx`) defines the visual bar: full-canvas 16:9 dark-cartographic / technical-documentary staging, tight camera framing, diegetic tethered callouts, and a single synchronized narrative caption strip.
- **One Dominant Visual:** Every technical scene centers on a single full-canvas visual narrative. Avoid repetitive 50/50 split-screens with a diagram on one side and bullet paragraphs on the other.
- **Projector vs. Audience Controls:**
  - In **projector mode (`!audience`)**, keep the stage clean like a produced film — no prominent button bars, form dropdowns, or dashboard chrome. Any local override controls MUST remain hidden or ultra-discreet (`opacity <= 0.25` when idle).
  - In **audience mode (`audience`)**, expose clear interactive controls (Play/Pause, Replay, chapter scrubbers, scenario toggles) and stack cleanly down to `320px`.
- **Evidence Clarity:** Always surface the scene's evidence status (`Measured`, `Illustrative`, `Concept`, `Pending`). Retain original chart axes and source colors when displaying original experimental raster figures.

## Prohibited Styling (MUST NOT)

- MUST NOT alter global CSS tokens without team approval.
- MUST NOT introduce generic SaaS card grids, bright light-mode panels, or remote web fonts.
- MUST NOT allow text or visual elements to overlap `.scene-footer` at `1920×1080` or `1366×768`.
