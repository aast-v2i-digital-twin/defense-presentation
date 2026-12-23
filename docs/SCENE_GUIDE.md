# Scene Development Guide

Every new or redesigned technical scene MUST match the cinematic quality benchmark established by Abdallah's V1 authentication film (`src/sections/simulation/AuthenticationExhibit.tsx`).

## 12-Step Scene Workflow

1. **Read the approved source content:** Verify exact claims, numbers, caveats, and time budget in [CONTENT_LOCK.md](CONTENT_LOCK.md) and [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md).
2. **Establish the single central message:** Define the one technical insight the audience must grasp in 5 seconds.
3. **Develop a short visual storyboard:** Break the explanation into 4–8 continuous narrative beats (Setup → Action → Resolution).
4. **Choose the primary visual subject:** Pick one dominant physical-to-digital visual (road network, vehicle + sensor, RSU verification gate, protocol timeline) — never a split-screen text list.
5. **Plan framing and camera movement:** Zoom tightly enough that vehicles, packets, waveforms, and status badges fill the 16:9 projected stage cleanly.
6. **Plan the animation timeline:** Map each beat to timestamps, easing (`cubic-bezier(0.4, 0, 0.2, 1)`), an end-of-sequence hold (1.5–2.5 s), and automatic seamless replay.
7. **Implement the animation:** Build a full-canvas native visual using Motion for React, SVG/Canvas, or ECharts with three motion layers (Primary, Secondary, Ambient).
8. **Add discreet supporting labels:** Use concise diegetic callouts and a single synchronized narrative caption strip rather than paragraphs.
9. **Verify technical accuracy:** Cross-check every metric, threshold, protocol step, and limitation against `CONTENT_LOCK.md` and the source PPTX.
10. **Verify automatic playback and replay:** Confirm the scene plays automatically on entry, holds briefly at the end, loops cleanly, and never auto-advances to another scene or video.
11. **Check presenter and audience behavior separately:**
    - **Projector (`!audience`):** Pure cinematic stage; controls hidden or ultra-discreet (low-opacity whisper bar on hover/focus only).
    - **Audience (`audience`):** Full interactive controls (Play/Pause, Replay, scenario toggles, chapter scrubbers) and mobile stacking down to `320px`.
    - **Reduced motion:** Crisp static keyframe state for every step with zero information loss.
12. **Render, inspect, and refine:** Build both targets, run Playwright checks, inspect actual `1920×1080`, `1366×768`, and `320×720` screenshots plus motion playback, and refine before opening a PR.

---

## Audience-Only Exhibit Architecture (Extension Points)

Interactive audience exhibits MUST remain strictly separated from projected defense scenes so the live defense never depends on internet connectivity or audience participation.

Planned audience-only exhibits (rendered only in `src/modes/AudienceMode.tsx` or gated by `audience === true`):

| Planned Exhibit | Target Section / Hook | Offline & Privacy Contract |
| --- | --- | --- |
| Phone motion-sensor IMU lab | `imu-trigger` (`audience` mode) | Uses DeviceMotion API with prerecorded synthetic fallback; never uploads sensor data |
| Consensus voting sandbox | `roadside-check` (`audience` mode) | Client-side interactive vehicle vote toggles & majority/unresolved explorer |
| Authentication packet lab | `simulation-demo` (`audience` mode) | Already active: Play/Pause/Replay, chapter scrubber, Valid vs Invalid signature toggle |
| Traffic forecasting comparison | `traffic-forecasting` (`audience` mode) | Road-only vs Spatial + Neighbors toggle & horizon scrubber |
| Interactive 3D enclosure | `vehicle-unit` (`audience` mode) | Optional `model-viewer` / Three.js layer explorer, labeled as design concept |
| Anonymous Project 2 feature poll | Dedicated audience drawer | Optional endpoint with offline fallback; zero effect on presenter build |
| Research-paper library | Dedicated audience drawer | Static curated bibliography links/citations |
| Invitation countdown & live status | Audience landing header | Local countdown / optional status badge; fully functional offline |
