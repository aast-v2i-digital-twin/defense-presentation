# Four contributor lanes

| Lane | Work | Review with |
| --- | --- | --- |
| 1 | Introduction, camera and camera evaluation | Morsy |
| 2 | Consensus and communication protocols | Ehab and Mark |
| 3 | Simulation and network evaluation | Abdallah |
| 4 | Dashboard, triggering, Omar evaluation, hardware and conclusion | Omar and Mahmoud |

Use Gemini or AGY, Claude, Copilot or Codex interchangeably. Give each tool the same instructions and branch scope. The integrator handles shared changes and resolves questions between lanes. Avoid two tools editing the same files simultaneously.

Example task prompts:

- Read AGENTS.md and the design and scene docs. Work in introduction, camera and evaluation-camera only. Stage the camera explanation around the supplied evidence and keep Morsy’s timings. Report missing figures and run the checks.
- Work in consensus and protocols only. Turn the Canva 11–18 decisions and operating phases into reversible reveals using shared components. Preserve the qualifications on signatures and decision outcomes.
- Work in simulation and evaluation-network only. Integrate Abdallah’s original demo and supplied figures. Preserve ±1 SD, 150 runs per point and the stated verification-time scaling.
- Work in dashboard-triggering, evaluation-omar, hardware and future-work only. Add the real local demo and enclosure concept as supplied, preserve Omar’s measured values and keep the proposed dashboard visibly labeled.
