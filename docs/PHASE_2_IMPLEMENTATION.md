# Phase 2 implementation report — 0.2.0

Phase 1 was approved and Phase 2 explicitly authorized. This phase extends the existing application; it does not rebuild it or introduce Phase 3 editing/assignment/cart features. Project: `C:\Users\edwar\source\repos\Pitik-Photobooth`.

## Delivered features

- Real MediaDevices camera integration, explicit device choice, preferred 1080p negotiation, optional higher-resolution request within capabilities, actual pixel reporting, preview/save mirror controls and camera lifecycle/error handling.
- One-Play automatic capture with 3–15-second countdown, 1–8 shots and 1–3 rounds, three-second inter-round preparation by default, monotonic pause/resume, cancel confirmation, unique run/shot IDs, durable-save acknowledgement and no extra final preparation.
- Standard Theme D capture interface and immersive fullscreen presentation sharing one stream/controller; countdown/flash/progress, completed thumbnails, mute and recording indicators. Fullscreen state is synchronized across shell/immersive controls.
- Original procedural offline beep/shutter effects. No music, microphone, external sound service or paid API was added.
- Optional consented silent continuous or per-shot MediaRecorder video. Video starts off on each new run setup. Per-shot clips use allocated photo IDs, finalize independently and must decode a frame before being reported ready. Video errors retain successful stills.
- Actual session gallery, original/lightbox viewing, previous/next navigation, video playback and additional runs that append stable numbering. Saved originals remain session-owned, independent from products and future customization.
- Restricted typed IPC, a serialized native media worker, per-session SQLite/files, source-resolution natural PNGs, presentation-oriented JPEG thumbnails, free-space estimation/reserve, recoverable writes and interrupted-session sealing/reconciliation.
- New-session isolation, explicit unexported-media warnings, configurable inactivity warning/reset, resource release, no-store private media responses and session cleanup restricted to application-owned roots.

## Architecture and storage

`src/main/phase2.ts` extends the secure shell and permission/lifecycle handling. `src/main/media` contains MediaClient, worker entry and MediaStorage. `src/shared/camera.ts` defines runtime schemas, settings and API projections; `src/shared/domain.ts` keeps Session, CaptureRun, CapturedPhoto, RecordedVideo, MediaAsset, PhotoThumbnail and future product-assignment contracts distinct. Preload exposes named validated operations/events rather than raw IPC/filesystem APIs.

Renderer camera modules separate source stream, state machine, recorder, sound and runtime orchestration. React views subscribe to controller snapshots; no large original buffers live in Zustand. Pending open requests are invalidated on navigation. The session store preserves catalog selections and favorites while adding gallery navigation. The Phase 1 camera boundary was removed.

Tables track sessions, runs, assets, photos and videos. Originals/videos remain files; SQLite stores metadata, references, order and lifecycle. Main/worker validate active ownership before every lookup/write. Opaque protocol URLs expose only approved assets of the active session. Natural originals are never overwritten by mirror changes; thumbnails and gallery presentation apply the saved mirror once.

See [Capture engine](CAMERA_ENGINE.md), [video lifecycle](VIDEO_RECORDING.md) and [storage/privacy](SESSION_STORAGE.md) for the exact implemented contracts and limits. No production user-data recovery browser/admin dashboard was added.

## Verification results

| Area | Result and evidence |
| --- | --- |
| Phase 1 baseline | Existing strict checks passed before implementation; all 18 original tests passed; original built-Electron workflow passed. Baseline logs: phase2-baseline-tests.txt and phase2-baseline-e2e.txt |
| Current strict TypeScript | Passed |
| Current ESLint | Passed |
| Actual development launcher | `node scripts/dev.mjs --smoke` passed: Vite + rebuilt main/preload/media worker + real Electron Welcome; no camera started |
| Current unit/component/integration tests | **67 tests, ten files passed**, including all 18 Phase 1 tests, idle-Welcome/critical-finalization privacy regressions and a sleep-like clock jump |
| Timing | Deterministic 1×1, 4×2 and 8×3 runs; exact default preparation boundary, no final preparation, pause/resume, pending-save pause, duplicate Play/order, cancel and timer cleanup passed |
| Persistence | Original bytes/resolution, thumbnails, duplicate protection, multi-run order, wrong-session rejection, disk-space injection, thumbnail failure, cleanup and interrupted-original reconciliation passed |
| Recording/inactivity | Consent/defaults, continuous/per-shot association/finalization, unsupported formats/write failure, warnings/grace and active-capture protection passed |
| Real browser media integration | Explicit development canvas source, real Chromium MediaRecorder and native worker/file storage passed; two-round continuous run plus an appended per-shot run, three playable video files and four ordered photos; no page errors |
| UI | Setup/gallery at 1366×768, 1440×900, 1920×1080 and 980×700 passed overflow checks; paused/immersive/lightbox screenshots captured and inspected |
| Simulated scaling | Initial synthetic-camera window rendered at devicePixelRatio 1.5; fixed Playwright viewports then override to ratio 1; physical high-DPI/multi-monitor behavior remains manual |
| Native runtime | Development and packaged Electron SQLite create/write/read/close/reopen and Sharp thumbnail smoke results are recorded separately |
| Production build | Passed; simulator branch/control compiled out of production renderer; source tagged simulation is rejected by production storage |
| Windows packaging | Separate Windows x64 unpacked app and unsigned NSIS installer generated under release/phase2; see final packaged evidence below |
| Final packaged customer smoke | Passed on version 0.2.0: Welcome → camera permission-denied screen → explicit session end → Welcome; physical getUserMedia deliberately blocked and temporary session cleaned |
| Physical webcam/audio hardware | **Not tested**; no physical camera was activated and no person recorded during automation |
| macOS / Apple Silicon / M5 | **Not tested**; usage description/camera entitlement and platform-neutral paths are prepared only |
| Installer installation/uninstallation | **Not performed**; no system-wide installation was needed |

Synthetic tests use readable SIMULATED / LEFT / RIGHT markers; they are not proof of physical built-in/USB camera compatibility. The main permission implementation is present, but actual OS permission, camera negotiation, hot-unplug, busy-device, audible sound quality and sleep/wake behavior require the owner's hardware acceptance. Video container/decoder support is runtime-dependent; no MP4 or mobile-playback guarantee is made.

Artifacts: [synthetic E2E result](phase2-synthetic-e2e.json), [setup](screenshots/phase2/setup-1366.png), [immersive view](screenshots/phase2/immersive.png), [gallery](screenshots/phase2/gallery-1366.png). Native and packaged result JSONs are named `phase2-native-development-result.json`, `phase2-native-packaged-result.json` and `phase2-packaged-e2e.json`. Packaged E2E deliberately blocks physical getUserMedia while checking Phase 2 startup/error/privacy flow; it is not a disguised synthetic production camera feature.

Final machine-readable evidence: [packaged flow](phase2-packaged-e2e.json), [packaged native modules](phase2-native-packaged-result.json), [development native modules](phase2-native-development-result.json), [packaged permission screen](screenshots/phase2/packaged-permission-denied.png). A first packaged automation attempt matched the repeated error text twice; its selector was narrowed to the status message and the corrected flow passed. That failed test-harness attempt is not counted as a passed run.

## Paths and startup

| Item | Path |
| --- | --- |
| Project | `C:\Users\edwar\source\repos\Pitik-Photobooth` |
| Phase 2 executable | `C:\Users\edwar\source\repos\Pitik-Photobooth\release\phase2\win-unpacked\Pitik.exe` |
| Phase 2 installer | `C:\Users\edwar\source\repos\Pitik-Photobooth\release\phase2\Pitik Setup 0.2.0.exe` |
| Normal Windows app data | `C:\Users\edwar\AppData\Roaming\Pitik` (Electron userData; an explicit user-data-dir overrides it) |
| Temporary customer media | `C:\Users\edwar\AppData\Roaming\Pitik\sessions\<session-uuid>` |
| Phase 1 rollback executable | `C:\Users\edwar\source\repos\Pitik-Photobooth\release\win-unpacked\Pitik.exe` |

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

Ordinary `npm run dev` works when the selected Node is >=24.15 on the 24 LTS line. No new dependencies, global tooling changes or execution-policy changes were required; the Phase 1 pins/native Node-API solution remain. The existing Git repository was preserved and no commit was created. Phase 1 release artifacts and approved screenshots remain available; Phase 2 screenshots have a separate directory.

## Known limits and remaining decisions

- Physical Windows webcam/USB/permission/audio/suspend acceptance and macOS/M5 validation remain pending. Packages are unsigned; clean-machine installer/signing/notarization and full assistive-technology review remain later release gates.
- Retention defaults are configurable operational recommendations: 24 hours for interrupted sessions, immediate end-session deletion with sealed retry on locks. Operator recovery access/final retention policy is unresolved. Unknown/corrupt databases stay private rather than being blindly exposed/deleted; operator hardening is still needed.
- Video timeslices/encoder startup are not exact clock guarantees. There is no transcoding/segment concatenation. A truncated recording may be unrecoverable; stills remain independently protected. Per-shot clip start follows the last configured countdown seconds subject to normal encoder/storage startup latency.
- Camera processing is capped at 24MP; the higher-resolution request is bounded at 4K for practical laptop resource use. Memory/backpressure limits stop unsafe video rather than promising unlimited recording.
- **No permanent digital export is implemented.** The UI warns that ending a session removes temporary media. Product assignment, full editor, cart, printing, QR, cloud, hardware/admin/payment features remain deferred.

Before Phase 3, complete the [manual physical-camera checklist](PHASE_2_MANUAL_TESTING.md) and review retention/recovery/resource defaults. The architecture supports shared immutable photo references and independent future product crops, but that product workflow is intentionally not implemented. Phase 2 is ready for owner review with these manual acceptance items; no commercial readiness is claimed. **Phase 3 has not started and requires explicit approval.**
