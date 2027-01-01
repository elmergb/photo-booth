# Project overview

> Phase 3 current status: version 0.3.0 implements fixed product shot counts, actual photo assignment, independent session drafts, the Fabric creative editor and shared preview. Earlier roadmap/Phase 1–2 prose below is historical where it conflicts. See [Phase 3 implementation](PHASE_3_IMPLEMENTATION.md) for verification and remaining manual acceptance. Phase 4 has not started.


Status: architecture approved; Phase 2 implementation. See [README](../README.md) for the inspected environment and [decision register](OPEN_QUESTIONS.md) for approval.

## Product objectives

Provide a real, offline-first Windows and macOS photo booth, including native Apple Silicon builds. Built-in laptop cameras, keyboard/mouse operation, responsive fullscreen layouts and future touch input are first-class requirements. No printer, subscription, paid API, external camera, or internet connection is required for core use.

Customers can select a product first or immediately take photos. Every captured original belongs to the session. Products reference originals and retain independent edits. A digital session can finish without creating a product. Local image/video export precedes any network delivery feature.

Commercial readiness is a Phase 6 release gate, not a claim about the planning deliverable. Recovery, retention and media persistence begin with Phase 2; they cannot safely wait until final stabilization.

## Recommended technology

| Area | Recommendation and justification | Compatibility gate |
| --- | --- | --- |
| Desktop | Supported stable Electron; candidate 45.8.2 from the release listing checked during planning | Recheck newest stable/security patch before installation; validate bundled Node/Chromium, native addons and supported OS floors |
| UI | React 19 stable line, React DOM on the same version, strict TypeScript | Resolve exact stable patches and matching types; enable strict, noUncheckedIndexedAccess and separate process configurations |
| Build | Vite with official React plugin; simple explicit builds for main/preload, no additional framework initially | Use development Node 24 LTS candidate; verify all engine and plugin peer ranges together |
| Styling | Tailwind CSS with its Vite plugin; semantic CSS custom properties as the design authority | Verify plugin version against chosen Vite; bundle all fonts/assets locally |
| UI state | Zustand for session view state, draft selection and cart projection | Do not put streams, media buffers or Fabric objects into persisted stores; SQLite owns durable records |
| Editor | Fabric.js browser runtime for selection, transforms, text and drawing | Verify published stable package/API, React lifecycle disposal, serialization and export fidelity in Phase 3 |
| Persistence | SQLite using better-sqlite3 in a dedicated local worker | Prove rebuild/prebuild compatibility with Electron on Windows x64 and macOS arm64 before committing the lockfile |
| Processing | Sharp for orientation normalization, thumbnails, JPEG/PNG encoding and metadata policy | Verify platform binaries, optional dependencies and ASAR unpacking in a packaged smoke test |
| Capture | MediaDevices/getUserMedia and canvas at actual stream resolution | Camera permission, negotiated resolution, stream interruption and integrated camera quality require real-device tests |
| Video | MediaRecorder, explicit consent, video tracks only | Probe MIME support and handle runtime failure; export the recorded container truthfully |
| Packaging | Electron Builder, Windows NSIS and macOS DMG candidates | Per-platform builds and native validation; signed/notarized distribution requires credentials later |
| Validation | Zod for runtime configuration/IPC schemas with inferred TypeScript types | Resolve current stable release; domain semantic checks supplement structural schemas |
| Tests | Vitest, React Testing Library, ESLint, Playwright for Electron workflow checks | Match peers/engines; confirm current Electron automation support before adopting harness |

Use npm with one committed lockfile once a usable npm installation is available. No packages are installed in Phase 0. Exact versions for unverified packages are intentionally not invented. Phase 1 must record a concrete matrix of resolved version, engines, peers, license, target binaries and smoke-test results before calling the dependency set validated.

SQLite is recommended over browser storage for transactional references and crash reconciliation. better-sqlite3 adds a native packaging cost, but avoids making the database contract depend on the stability of `node:sqlite` in Electron's embedded Node release. Reassess that choice at installation time; changing the driver should not change domain models. Do not add an ORM for this small schema.

Use the browser-only Fabric distribution available in the selected stable release. Upstream documentation and the repository may describe different release stages; do not install a prerelease or add server-side canvas/jsdom merely to match a documentation example. High-resolution rendering will use the same Chromium/Fabric rendering path as the editor.

FFmpeg, ZIP and QR dependencies are introduced only in the phase needing them. Preserve native recorded video first; MP4 conversion is not promised. No separate server runs during core offline operation; the later LAN delivery server is embedded and session-scoped.

## Theme D interpretation

The four supplied references define visual direction, not production assets or completed screens:

1. Welcome: compact PITIK wordmark, oversized heavy italic headline, two large pink/lavender choices and violet actions.
2. Session gallery: numbered photo grid on the left, lavender next-action panel on the right, take-more action below. Replace the initial QR-first action with real local digital export until Phase 5 is available. The heading uses the actual photo count, not a fixed eight.
3. Templates: searchable/filterable gallery on the left, large selected preview on the right, favorite and selection indicators. The step counter must follow the current branch; do not hardcode the reference's `02 / 08`.
4. Editor: large lavender canvas stage on the left and focused tool tabs on the right. Use “Preview design” before printing exists. A heart indicates favorite state only where its scope is clear.

Proposed initial tokens, to tune against the references: ivory `#FCF8F3`, ink `#0A090B`, violet `#7000F5`, lavender `#E9D8FC`, pink `#FFDCE9`, muted `#747078`, border `#D0C9D1`; spacing 4/8/12/16/24/32/48 px; control radius 16–24 px; preview radius 28–40 px. Use solid fills, restrained shadows, and a locally bundled licensed sans family with real bold italic weights. Display text can be heavy italic; body, settings and error text remain easy to read. Font choice and license remain open.

Central primitives: Button (primary/outline/quiet/destructive), selection card, preview panel, dialog, navigation header, segmented filter, labeled setting, empty/loading/error state and visible focus ring. Controls have at least 48 px practical touch targets. Validate text contrast, focus visibility, selected state beyond color, keyboard dialogs and reduced motion. Avoid decorative animation during capture.

At 1440×900 and 1920×1080 preserve gallery-plus-preview proportions. At 1366×768 reduce display type/gaps and scroll the gallery independently while preserving reachable primary actions. At narrower resized windows stack preview and controls in task order; avoid fixed-height clipping. Size the editor backing canvas independently from CSS size for high DPI. Responsive review requires rendered screens in Phase 1 onward; no such review is claimed now.

Reference portraits, stickers and fonts are not assumed licensed for shipping. Retain the visual concept with original or licensed assets and a license inventory. Any development media must visibly say SIMULATED and be excluded from customer capture records.

## Evidence checked during planning

These sources support individual choices, not a tested combined dependency set. Recheck before installing.

- [Electron stable releases](https://releases.electronjs.org/?channel=stable): the retrieved listing identifies 45.8.2 as stable and 46 as beta.
- [React versions](https://react.dev/versions): retrieved documentation identifies the 19.3 stable line.
- [Vite requirements](https://vite.dev/guide/): documents development Node requirements; the host Node version is a candidate, not proof of all package compatibility.
- [Tailwind Vite integration](https://tailwindcss.com/docs/installation/using-vite): official Vite plugin route.
- [Fabric repository](https://github.com/fabricjs/fabric.js/) and [upgrade guide](https://www.fabricjs.com/docs/upgrading/upgrading-to-fabric-70/): browser/Node separation and version-sensitive APIs; confirm published package metadata.
- [Node SQLite documentation](https://nodejs.org/download/release/v26.8.2/docs/api/sqlite.html): illustrates why stability must be checked against the embedded runtime rather than development Node.
- [Sharp installation](https://sharp.pixelplumbing.com/install/): native binary and Electron packaging requirements.
- [Electron security guidance](https://www.electronjs.org/docs/latest/tutorial/security): isolation, sandbox, permissions and IPC boundaries.
- [Electron Builder platform guidance](https://www.electron.build/v26/docs/features/multi-platform-build/): target-native builds and macOS signing constraints.
- [Apple capture authorization](https://developer.apple.com/documentation/bundleresources/requesting-authorization-for-media-capture-on-macos) and [Electron permissions API](https://www.electronjs.org/docs/latest/api/system-preferences): platform permission requirements.
- [MediaRecorder MIME probing](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static): runtime support probing still requires failure handling.

## Boundaries

No admin dashboard, hardware integration, physical booth construction, sensors, payments, revenue analytics, subscriptions, cloud services, multi-branch management, remote administration, production printing or DSLR SDKs. Animated strips, GIF and boomerang are deferred. Do not build placeholder modules for all deferred ideas.


## Phase 3 implementation update

Phase 3 delivers authoring for future delivery: assignment, six actual-photo templates, local creative tools, independent session designs and shared preview. Named products describe compositions, without physical manufacturing or permanent export. See [current workflows](PHOTO_ASSIGNMENT.md).
