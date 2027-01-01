# AGENTS.md

[Serah terima lengkap karakter dan aset HAFIZ](assets/history/README.md). Untuk memulihkan semua versi dari root repository, jalankan `python3 assets/history/restore_all.py --workspace`.

## Choose the task

For animation tasks (themes, scripts, audio, scenes, assets or project ZIPs), open [HAFIZ Director](skills/hafiz-3d-director/SKILL.md) first. Follow that single production guide. A request to make an episode does not require editing the engine.

For code changes, use the engineering instructions below.

## Repo shape

- Static browser app; no bundler, transpiler, or build step. Pages load ES modules directly and pull Three.js 0.160.0, JSZip, and mp4-muxer from jsDelivr.
- `render.html` + `studio.js` is the main Render Studio (project loading, validation, animation preview, MP4 export). `engine/*.js` contains the runtime engine modules.
- `audio.html` + `audio-json-v6.js` drives local audio analysis; it spawns module worker `audio-worker-v6.js`. Shared logic lives in `audio-core.mjs` and `audio-resilience-v6.mjs`; `audio-resilience.mjs` is legacy but still tested.
- Project JSON schema and director workflow live in `skills/hafiz-3d-director/` (`SKILL.md`, `references/engine-reference.md`, `examples/*.json`). `scripts/pack_project.py` validates and packages ZIPs. `docs/` contains feature notes, not the source of truth when they conflict with engine code.
- `engine/registry.js` owns the 12-character built-in roster; tests enforce identity locking and outfit whitelists.

## Commands

- Install: `npm ci` — needed because tests and motion tools use the pinned local `three@0.160.0`, not the CDN.
- `npm test` — full CI suite (engine tests + audio tests).
- `npm run test:engine` — only `tests/*.test.mjs`.
- `npm run test:audio` — only root `audio-*.test.mjs` files.
- `npm run test:motion` — dance, locomotion, pivot, transition, turn, and motion-pipeline regression tools.
- Run one motion tool: `node --import ./tools/dom-stub.mjs tools/test-locomotion.mjs`.
- Run one Node test: `node --test tests/camera.test.mjs`.
- CI (`.github/workflows/engine-tests.yml`) uses Node 22 and runs `npm ci`, `npm test`, then `npm run test:motion`. There are no lint, typecheck, or build scripts.

## Non-obvious rules

- `engine/*.js` imports Three from the jsDelivr URL, not bare `three`. Node cannot load that URL:
  - `tests/camera.test.mjs` registers `tests/three-cdn-loader.mjs` to rewrite the CDN URL to npm `three`.
  - Motion/export tools (`tools/test-*.mjs`, `tools/export-cast.mjs`) read engine source text and replace the CDN URL with `import.meta.resolve('three')`.
  - Follow one of these patterns for new Node tests/tools that load Three-dependent engine modules.
- Motion tests need `--import ./tools/dom-stub.mjs` because character painting expects `document` canvas APIs.
- Browser module cache-busting is manual. Imports use `?v=...` query strings in `studio.js`, `engine/*.js`, `audio-json-v6.js`, `audio-worker-v6.js`, and HTML script tags. After editing a module, bump its `?v=` in every importer and in the HTML script tag. Importing the same module under different `?v=` values evaluates two separate module instances, so keep shared-module tags consistent.
- Keep production guidance in `skills/hafiz-3d-director/SKILL.md`. The top-level skills link is for compatibility. Keep schema details in the matching references and historical notes in CHANGELOG.md.
- Run `python3 tools/sync_director.py` and then `python3 tools/sync_director.py --check` after Director or Studio version changes. This updates the embedded download and labels in claude.html.
