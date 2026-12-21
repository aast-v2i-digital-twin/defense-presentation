# Build and delivery

- `npm run build:presenter` creates `dist/presenter` for projector and presenter.
- `npm run build:audience` creates `dist/audience` from a separate application entry. It copies only branding and fonts from public directories. Add explicitly approved public media through reviewed application imports or a narrow asset allowlist.
- `npm run serve -- presenter 4173` serves the defense on loopback using Node.js and supports byte ranges for local media. Start the presenter at `/#presenter/cover`. The projector and presenter must share an origin and browser profile for BroadcastChannel. Two separate computers require another synchronization mechanism.
- Copy `dist/presenter` and `scripts/serve.mjs` with their relative directories intact if moving the built deck to a machine with Node.js. Stage real recordings before building or copy them into the corresponding dist paths afterwards.
- Private notes are editable in the presenter and persisted in that browser’s localStorage. For portability, create `private/notes.private.json` mapping scene IDs to strings and import it on the defense machine. Reimport for a changed port, hostname or browser profile. Notes travel neither through BroadcastChannel nor the audience build.
- The controlled audience workflow is manual, requires `PUBLISH` from main and uses the `github-pages` environment. After content approval, enable GitHub Actions as the Pages source and dispatch the workflow. Upload only `dist/audience`. The audience uses relative asset paths and scene hashes, and works under a Pages project subpath.
