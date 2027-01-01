# Phase 3 implementation — 0.3.0

Phase 3 extends the existing application with actual photo assignment, independent product drafts and a working Fabric creative editor. The camera/gallery architecture was preserved. No Phase 4 delivery, commercial cart, QR, payment, printing or hardware subsystem was introduced. Owner review and remaining manual acceptance are required before any claim of commercial readiness.

## Delivered behavior

Product-first shots are read-only and derived from unique logical layout assignments. Single/three/four/grid/feature layouts use their configured counts; the repeated double strip requires four shots, not eight. A binding separate from mutable UI state, the capture controller and the media worker enforce the rule. Free capture keeps 1–8 adjustable shots. Rounds/countdown, mirrors, sound and consented silent video remain adjustable.

The working paths are product-first capture → Build My Design, photo-first gallery → Create a Product without recapture, and My Designs → Create Another Product using shared originals. Assignment supports slot selection, click/drag insertion, replacement/removal/swapping, nonrepeating Auto fill, usage indicators and completion gating. Taking more photos preserves assignments.

The editor provides independent cover-clamped crops, zoom/rotation/flip/reset/replacement, 24 original stickers, five local font families, editable text/headlines, vector drawing, eight filter choices, background colors/patterns, calendar options, layers, bounded independent undo/redo and keyboard shortcuts. View zoom helps tall compositions. Confirmed template/layout switching preserves compatible work; Save as New Design duplicates independently.

My Designs opens, duplicates and deletes editable products. Final read-only preview uses the same scene builder without selection handles. Save Design writes a private bounded thumbnail and acknowledged editable draft. It is temporary session storage, not customer delivery or permanent export.

## Architecture, reuse and database

Originals remain session-owned immutable PNG files. Each draft references photo UUIDs through independent per-slot transforms. Several products can reference Photo #2 without copying its source file. The integration workflow creates a strip, keychain and calendar, crops only the keychain, deletes it, and verifies unchanged original checksums and functional remaining designs.

Strict schemaVersion 1 documents contain the structural catalog snapshot, assignments, ordered typed customer elements, background/calendar values and revision/status/timestamps. The worker checks active-session ownership, ready-photo references, approved snapshots, local stickers and bounded values. The existing session SQLite database gains drafts and draft_photos tables with foreign keys. Writes use optimistic revisions, dirty tokens, debounce and navigation flushes. Undo after autosave retains the current database revision; late acknowledgements preserve newer edits. Errors remain visible and dirty. See [draft schema, SQL and limits](DESIGN_DRAFTS.md).

The shared Fabric builder serves assignment, editor, My Designs fallback and final preview. Normalized geometry is independent from CSS viewport dimensions. Natural 1600px derivatives receive mirror metadata exactly once. Cover math includes rotation and clamps all clipping corners. Double strips repeat one logical composition. Protected foregrounds remain above editable objects. See [rendering and template authoring](RENDERING_ENGINE.md).

Fabric 7.4.0 stable browser files are vendored unchanged with MIT license and npm integrity/provenance. Separate scoped browser/core packages were beta-only when reviewed. This avoids adding node-canvas/server rendering to Chromium. Inter Variable, Cormorant Garamond, Caveat, Press Start 2P and Bebas Neue are bundled locally under SIL OFL 1.1. All 24 sticker SVGs and procedural template interpretations are original project artwork. See [fonts/artwork](CREATIVE_EDITOR.md), [asset licenses](ASSET_LICENSES.md) and phase3-dependencies.json.

## Six template implementations

| Template | Actual composition |
| --- | --- |
| Retro Paint | Original retro Pitik Studio window, protected tools/palette, actual clipped photos |
| Classic Filipino Calendar | Real photos, configurable month/year, correct weekdays/month lengths/leap years, highlight |
| Blue Year | Blue editorial composition, real photos and accurate dynamic calendar |
| Film Club | Real multiple frames, film borders/perforations, optional monochrome |
| Scrapbook | Real frames, paper/tape treatment and movable customer stickers |
| Magazine Cover | Featured photos and editable headline/supporting text |

Phase 1 selection cards remain catalog artwork. Final designs do not substitute sample faces for captured photos. These are original functional interpretations, not pixel-perfect copies of reference artwork. Fine title/calendar details are small in tall strips; portrait layouts or editor view zoom provide a larger presentation. Physical output sizes, bleed and delivery DPI remain unapproved future specifications.

## Verification

| Check | Evidence and limits |
| --- | --- |
| Baseline | All 67 original tests passed before changes; baseline logs retained |
| Strict checks | TypeScript strict and ESLint passed |
| Automated suite | 102 tests across 14 files passed; original tests retained |
| Phase 2 regression | Synthetic camera, real Chromium continuous/per-shot MediaRecorder, gallery/mirror and cleanup passed |
| New domain/controller tests | Logical shot counts/overrides, assignment/reuse, crop coverage, independent history/duplication, serialization, revisions and save races |
| SQLite/Sharp tests | Cross-session rejection, altered snapshots, stale writes, thumbnail invalidation, original preservation, cleanup and a 24-photo run plus four earlier photos and three drafts |
| Actual editor flow | Product selection retained across capture; assignment, sticker/text/drawing/filter, undo/redo, six template switches, three saved independent products, delete/duplicate and original checksums |
| Preview equivalence | Editor/preview pixels normalized and compared, excluding the selection layer; minor scaling/antialiasing differences allowed |
| Responsive layout | Screenshots at 1366×768, 1440×900, 1920×1080 and 980×700; page overflow assertions and independently scrolling tools |
| Windows package/offline/native | Passed: matching final build, native modules and offline workflow; see release evidence below. Installer installation remains manual |
| Physical hardware | Not automatically activated or certified; cameras/audio/macOS/M5 and event-length operation remain manual |

Evidence: [tests](phase3-tests.txt), [build](phase3-build.txt), [media regression](phase3-media-regression.txt), [development workflow](phase3-development-e2e.json). Development automation uses an explicitly labeled synthetic canvas. Packaged automation deliberately denies physical getUserMedia and inserts labeled synthetic images through ordinary restricted capture IPC into its disposable session. No production simulator toggle or test backdoor was added. The fixture source field follows the production capture contract; it does not prove a physical camera capture.

Earlier failed verification attempts exposed local-server offline blocking, custom-scheme canvas CORS, Fabric 7 origin defaults and Strict Mode disposal restoring a DOM canvas. These were corrected and rerun. Screenshots now wait for rendering and a stable post-resize frame. The development watcher excludes release/docs and Tailwind scans renderer sources, avoiding reloads caused by generated artifacts.

## Visual and performance observations

- [Fixed product camera](screenshots/phase3/fixed-product-camera.png)
- [Assignment 1366](screenshots/phase3/assignment-1366.png) and [980](screenshots/phase3/assignment-980.png)
- [Editor 1366](screenshots/phase3/editor-1366.png), [1440](screenshots/phase3/editor-1440.png), [1920](screenshots/phase3/editor-1920.png) and [980](screenshots/phase3/editor-980.png)
- [Retro Paint](screenshots/phase3/template-paint.png), [Filipino Calendar](screenshots/phase3/template-pinoy.png), [Blue Year](screenshots/phase3/template-blue.png), [Film Club](screenshots/phase3/template-film.png), [Scrapbook](screenshots/phase3/template-scrap.png), [Magazine Cover](screenshots/phase3/template-cover.png)
- [Final preview](screenshots/phase3/final-preview.png) and [My Designs](screenshots/phase3/my-designs.png)

Visual inspection checks real fixture insertion, mirror presentation, calendar alignment, protected structure, selection controls, independent product previews and Theme D consistency. Fixtures contain no customer likenesses. Natural-photo aesthetics and fine pointer/touch interactions remain owner acceptance items.

Preview decoding is capped at 1600px. Image caching and 30-snapshot history are bounded and cleared at session end. Objects/listeners/canvases are disposed; the Electron workflow asserts exactly one lower/upper canvas pair after Strict Mode remounting. The short development run observed roughly 290 MiB renderer and 270 MiB GPU working sets plus Electron browser/utility processes; per-run values are in the JSON. These are process snapshots after cleanup, not peak memory, leak testing or M5 certification. Production JS is about 714 kB minified; Vite emits a nonfatal chunk-size warning. Long-event profiling/code splitting remain future optimization work.

## Release and startup

Version is **0.3.0**. Separate release/phase3 output preserves earlier Phase 1/2 artifacts. Approximately 35 GiB was available before packaging. No unrelated releases/development files were deleted. The Windows artifacts are unsigned; installation/uninstallation and signing remain manual release work.

```text
C:\Users\edwar\source\repos\Pitik-Photobooth\release\phase3\win-unpacked\Pitik.exe
C:\Users\edwar\source\repos\Pitik-Photobooth\release\phase3\Pitik Setup 0.3.0.exe
```

On this machine, use cmd.exe:

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

With compatible Node 24.15+ already selected, use npm ci then npm run dev. Development uses port 5173; isolated integration uses 5187. Native smoke tests use disposable SQLite/Sharp fixtures. `node scripts/phase3-packaged-e2e.mjs` runs the packaged offline synthetic workflow with scaling emulation.

## Acceptance categories and Phase 4 gate

**Implemented and verified with synthetic/automated evidence:** fixed capture counts, assignments/reuse/independence, original preservation, six actual-photo templates, calendar dates, exercised creative tools, persistence/duplication/deletion, shared preview, privacy/cleanup and checks above. This does not replace every natural-photo owner interaction.

**Implemented, awaiting manual acceptance:** consenting physical camera/video/audio, natural-photo aesthetics, all pointer/trackpad/touch transforms, real idle/error/recovery/event soak, installer operation, macOS packaging/permissions and MacBook M5 performance. Undo history is not restored after process interruption. A new customer cannot browse retained interrupted sessions. Low-space/corrupt-asset guard paths warrant operator fault injection. Deletion is normal filesystem removal, not forensic erasure.

**Deferred:** permanent export/delivery, cart/quantity/prices/payments, QR/mobile download, printing, cloud, booth hardware, admin/authentication, AI editing and physical output specifications. None is represented as working.

**Blocked:** no known implementation blocker in the verified Windows development path. Unavailable physical/macOS hardware prevents certifying those checks. Final packaged verification is reported explicitly below.

Phase 4 can consume the versioned authoring model and shared rendering boundary after owner approval. It still requires decisions on output dimensions/DPI, delivery/privacy, signing and hardware acceptance. No Phase 4 implementation has begun. Follow [the owner checklist](PHASE_3_MANUAL_TESTING.md) before approving progression.


## Final Windows release evidence

The final 0.3.0 Windows x64 package passed its offline synthetic customer workflow with no page errors. All 41 production build files in app.asar match the frozen current build byte for byte. SQLite create/write/read/close/reopen and Sharp thumbnail generation passed in packaged Electron 45.8.3. All six templates, all 24 local sticker images and five local font families loaded without an internet connection. Bundled Fabric/font license files were confirmed. Phase 1/2 release directories were preserved.

The app started at device pixel ratio 2. The editor explicitly verified pixel ratio 2 and canvas backing scale 2.00 before screenshot capture. Playwright later resets display emulation for screenshots; the final result pixel ratio is therefore recorded separately. This is software high-DPI verification, not a target-display hardware test. Maximum normalized editor/preview mean absolute channel difference was 2.478/255 (tolerance 12), across the strip, keychain and calendar saves.

The final unsigned installer is 138.4 MiB. Installer installation/uninstallation was not performed. The packaged renderer/GPU working sets after session cleanup were approximately 217/180 MiB; these are short-run snapshots, not peak or long-duration measurements.

Machine-readable evidence: [package/source and artifact checksums](phase3-release-check.json), [packaged workflow/scaling/preview comparison](phase3-packaged-e2e.json), [packaged native modules](phase3-native-packaged-result.json), [development native modules](phase3-native-development-result.json), [packaging log](phase3-packaging.txt), [packaged workflow log](phase3-packaged-e2e.txt). Packaged screenshots: [editor](screenshots/phase3/packaged-editor-1366.png), [narrow editor](screenshots/phase3/packaged-editor-980.png), [final preview](screenshots/phase3/packaged-final-preview.png), [My Designs](screenshots/phase3/packaged-my-designs.png).

The original 67 tests remain and 35 new tests pass (102 total). The final Phase 2 real-MediaRecorder synthetic regression passed again. Documentation links/fences and git diff whitespace checks passed. No automated test activated a physical camera. The owner manual checklist remains open; Phase 4 remains unstarted.
