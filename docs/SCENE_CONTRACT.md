# Scene contract

Each section owns a typed `scenes.ts` export. `SceneRegistry.ts` assembles the sequence. The timing schedule lives in `Sections.ts`. All scene content renders in both builds and must be approved for eventual public release.

Start from [scene-template.ts](scene-template.ts). Set a durable slug, section, owner, title, positive whole-second budget, source references, display text, steps, local asset paths and evidence. A flow has one starting node plus one node per step. Use `placeholder: true` for unfinished content and record pending paths separately from required assets. A video has one asset entry. Moving the slide order does not require renaming IDs.

Mark Morsy’s unapproved material with `provisional: true`. A public required asset fails validation when missing. Use `evidence/` paths with status `local` for approved local-rehearsal files, as defined in [Asset Inventory](ASSET_INVENTORY.md). Local-evidence scenes render an alternative when the presenter files are unavailable or when running the audience build. A pending recording renders the pending state until its local file can load. Review publication before changing these policies.

Scene components receive a zero-based step. Place scene-level interactive state inside the scene component. Navigation revisits a scene at the appropriate reveal step and remounts its internal demo state. Section timers restart on entry into a different section, while the overall timer continues. Timers are manually started and paused and never advance scenes automatically.
