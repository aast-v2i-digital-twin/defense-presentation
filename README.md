# Secure Digital Twin

Interactive AASTMT CCIT defense for vehicle-to-infrastructure communication and AI-based accident detection. The scene order reserves 36 minutes across eight sections.

## Run the defense

Use Node.js 22.12+ and npm. Install while online and rehearse the built distributions before disconnecting.

```sh
npm ci
npm run build
npm run serve
```

Open the presenter console at `http://127.0.0.1:4173/#presenter/cover` and choose **Open projector window**. Move that window to the projector and press **F**. Use the same browser profile, hostname and port for both windows.

| Key | Action |
| --- | --- |
| Right, Down, Space | Advance one step |
| Left, Up | Reverse one step |
| Page Down / Page Up | Move directly between scenes |
| F | Toggle projector fullscreen |
| B | Toggle the projector blackout |

Start the timers from the presenter console when the defense begins. Step changes and blackouts are synchronized across both windows. Browser focus stays with interactive controls while using them. To see the audience build independently, use `npm run serve -- audience 4174` and open `http://127.0.0.1:4174/`.

## Develop and verify

```sh
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:build
npx playwright install chromium
npm run test:browser
```

Read [AGENTS.md](AGENTS.md), the [design system](docs/DESIGN_SYSTEM.md), the [scene contract](docs/SCENE_CONTRACT.md) and the [content lock](docs/CONTENT_LOCK.md) before editing. See [required assets](docs/ASSETS_REQUIRED.md) and [deployment](docs/DEPLOYMENT.md) for rehearsal and shipping.
