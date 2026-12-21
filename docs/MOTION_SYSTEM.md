# Motion System

The presentation uses LottieFiles' **Premium** motion personality anchored to `cubic-bezier(0.4, 0, 0.2, 1)` with **0% overshoot** (exported in `src/components/cinematicMotion.ts`).

## Core Motion Rules (MUST)

- **Three Motion Layers:** Every cinematic scene combines a **Primary** narrative action (camera move, vehicle/packet trajectory, waveform draw), **Secondary** supporting richness (dimming non-focus elements, RF ripples, check draw-in, firm rejection shake), and restrained **Ambient** life (subtle scan pulse or grid shimmer).
- **Automatic Playback & Seamless Replay:** Technical demonstrations MUST start automatically on entry, hold their resolved final visual state briefly (`1.5–2.5 s`), and replay automatically. Animations MUST NEVER auto-advance to another scene or interrupt into a video on their own.
- **Purposeful Camera Framing:** Zoom tightly enough (`1.2×–2.2×` on focal moments) that vehicles, packet fields, waveforms, and RSU checks command the 16:9 screen.
- **Object Continuity:** Maintain persistent visual identities for vehicles, credentials, packets, and the RSU across consecutive scenes (especially across Mark's protocol scenes and Omar's physical-to-digital twin journey).
- **Reduced Motion:** `prefers-reduced-motion: reduce` MUST disable continuous camera moves, tickers, and transitions while displaying complete, legible keyframe states for every step.

## Timing Standards

| Motion Role | Duration | Easing |
| --- | --- | --- |
| Micro-feedback / toggle | 120–160 ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Standard reveal / callout | 420–560 ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Staged camera move / chapter shift | 650–950 ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Rejection shake (firm, no overshoot) | 300–360 ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| End-of-film hold before auto-replay | 1,800–2,400 ms | Static hold |

## Reference Scene Storyboards

| Scene | Intent & Subject | Setup → Action → Resolution |
| --- | --- | --- |
| Cover | Confidence. Blue-hour road to digital duplicate | Hold branding → reveal road & linework → stable title |
| V1 Demo (Benchmark) | Precision. Sheraton V2I authentication film | Tight AAST zoom → traffic & RSU → focus vehicle & 3-part packet → wireless arc → dual RSU checks → accept/reject → hold & loop |
| Consensus (Ehab) | Clarity. One crash, multiple camera views | Incident & occluded cones → verified alert → RSU proximity/time filter → 1 vote/vehicle → majority/unresolved outcomes → hold & loop |
| Protocols (Mark) | Continuity. Enrollment to 5 operating phases | TA enrollment & credential → vehicle signing → receiver checks & replay reject → TLS backend → 5 continuous phases with immediate warning |
| Digital Twin (Omar A1) | Cohesion. Physical road to virtual twin | Synchronized physical/virtual vehicles → V2I & backend verify → research modules vs proposed dashboard |
| Forecasting (Omar A2) | Anticipation. Incoming spatial congestion | Interconnected network → 120 s history → target vs neighbor congestion → 60 s horizon forecast |
| IMU Trigger (Omar A3) | Attention. Deterministic candidate trigger | Vehicle zoom & sensor → 100 Hz live signal → 5-sample average → 0.717 g crossing → 2 s cooldown → camera review |
| Evaluation Charts (Omar B1/B2) | Rigor. Measured trade-offs | Zero-based animated MAE bars & V1→V2 recall/precision trade-off vectors |
