# Development roadmap

> Phase 5 current status: version 0.5.0 adds independent temporary QR delivery snapshots and a mobile gallery. Ordinary End Session clears the desktop customer and source session while ready delivery snapshots keep their fixed remaining lifetime. App close, expiry, explicit revocation or interface loss ends access. Permanent exports remain separate. Physical phone acceptance is unverified. See [Phase 5 implementation](PHASE_5_IMPLEMENTATION.md). Older phase notes below are historical where they conflict.

This document defines proposed phase gates. Phase 0 is approved. Phase 2 is implemented for owner review; physical camera/macOS acceptance remains pending. Current verification is in PHASE_2_IMPLEMENTATION.md. See [Open questions](OPEN_QUESTIONS.md) for decisions and [Architecture](ARCHITECTURE.md) for technical contracts.

## Phase 0 — Planning

Deliver the seven requested documents: stack/justification, architecture/folders, customer workflows, models, capture state machine, reuse/rendering/storage strategy, cross-platform considerations, risks, roadmap, acceptance criteria and decision register.

Acceptance: inspect the actual workspace and applicable instructions; distinguish proposed from verified functionality; review all four reference screens; cite official compatibility sources; identify remaining dependency/runtime validation; validate documentation links and Markdown fences; record unrun implementation checks honestly. Architecture and Phase 1 have been approved. Phase 3 was explicitly authorized and is implemented. Phase 4 still requires explicit owner approval.

## Phase 1 — Foundation and UI

First resolve and record an exact stable dependency matrix, including licenses, Node engines and peers. Establish npm availability without silently modifying unrelated global tooling. Create Electron/React/strict TypeScript/Vite/Tailwind setup, process separation, restricted preload, design tokens and accessible components. Validate configuration files and add Welcome, Product Selection, Layout Selection and Template Gallery with responsive navigation, search, categories and favorites. Use clearly labeled licensed preview samples, never customer-looking fake captures.

Run an early native packaging spike: the chosen SQLite driver can create/reopen a small database, Sharp can generate a thumbnail, and their binaries load from a packaged app. This is dependency validation, not implementation of cart/export. On a Mac build host, validate the same for arm64 as soon as available. Failure must resolve before the dependency baseline is declared compatible.

Acceptance: both welcome choices navigate correctly; photo-first reaches an honest camera-stage boundary until Phase 2; compatible configurations alone are selectable; invalid configs fail with field-level messages and previous-good fallback; shell security options/IPC allowlisting verified; no paid service or network dependency at runtime. Review keyboard/focus, fullscreen and resized views at 1366×768, 1440×900, 1920×1080 and high DPI. Tests cover configuration cross-references and selection rules. Run typecheck, lint, tests, build and startup smoke checks on available platforms. Unavailable Mac validation stays explicitly open.

## Phase 2 — Camera and capture engine

Implement real MediaDevices setup, camera selection, automatic capture controller, settings bounds, progress, pause/resume/cancel, optional consented silent video and session gallery. Include local durable original storage, session ownership checks, low-space checks, crash reconciliation and minimal lifecycle cleanup now. Add a development-only camera adapter that visibly marks simulated frames and is unavailable in production builds.

Acceptance: one PLAY yields exactly shots×rounds persisted originals (1–24) with no inter-shot interaction; default 4×2 yields eight. Pause retains remaining countdown; pause during a save settles one shot; cancel preserves completed captures; repeated PLAY/remount/stale callbacks do not duplicate captures. Additional runs append. Permission denial, no camera, busy device, disconnect, write failure, recorder error and suspend have tested recovery paths. Video starts only with consent, requests no audio, uses a supported format and stops/finalizes on completion. Failure leaves stills usable. Real camera tests confirm actual resolution and no accidental preview-only downscaling. Per-session storage is inaccessible from another session.

Automated checks: fake-clock transition/timing tests across all bounds and rounds; pause/resume at countdown/save boundaries; idempotent retry after lost acknowledgement; cancel confirmation; stale run callbacks; recording failure independent of stills; file/database reconciliation; session ownership. Manual checks: real built-in camera on each available target, permission denial/re-enable, unplug or device loss where possible, sleep/wake, video playback and low-disk simulation in a controlled test directory.

## Phase 3 — Product creation

Implement assignment/reordering/replacement, canonical layout/template rendering, calendars and Fabric editor. Add initial original/licensed template content: Retro Paint, Classic Filipino Calendar, Aesthetic Calendar, Film Club, Scrapbook and Magazine Cover. Cover the specified layout families and product compatibility through configuration, using agreed dimensions. Implement per-product scenes, text, fonts/colors, background, stickers, draw, filters, crop, transforms, layers, reset and undo/redo.

Acceptance: a single original can appear in several products with independent crop/filter; changing one leaves the others unchanged. Required structures stay locked after load and serialization. Original pixels/files are unchanged. Reopen a saved draft without losing edits. All listed editor operations are reachable by keyboard/mouse; no hover-only essential actions. New templates using existing primitives load from validated writable config/assets without source changes. Invalid assets/scripts/external references are rejected. Calendars match real month/year, leap years and locale week-start.

Automated checks: shared photo/different crop, scene round-trip/migration, locked-node enforcement, compatibility, calendar boundaries, coordinate transforms, preview/export fixture comparison, font readiness and dimension invariants. Manual checks: complex edits, undo/redo across operations, high-DPI resizing and large-photo responsiveness. Export parity prototype in this phase validates the rendering strategy before Phase 4 expands delivery.

## Phase 4 — Cart and local digital export

Implement multiple editable products, independent duplication, quantity/removal, local original/design/video export, organized folders and per-item results. Finish retention/inactivity controls and attended interrupted-session recovery policy. Harden cleanup and crash recovery. ZIP is optional and should use a maintained local streaming library only if needed. No printer or network is required.

Acceptance: photo-only session exports with an empty cart; cart duplicates are independently editable; removing any/all items preserves originals. PNG/JPEG match configured exact pixel dimensions, orientations and scene composition with local fonts. Native video exports with its actual extension/MIME and plays. Exported files remain after session reset/retention cleanup. Partial export failure and retries do not overwrite or delete prior successful files. No managed temporary folder can be chosen as a permanent export destination. Session end/inactivity clears media/UI and prevents previous-customer access; interrupted sessions follow the approved recovery policy.

Automated checks: duplication/deletion invariants, quantity rules, export dimension and naming collisions, per-item retry/cancel behavior, destination root restrictions, traversal/reparse-point rejection, cleanup idempotency/locked-file retry, session isolation including IPC/media protocol, migration and retention boundary tests. Manual end-to-end checks: both welcome paths, multiple designs from reused originals, more photos, video, offline export and reset, including a crash followed by recovery. Confirm customer exports survive every cleanup case.

## Phase 5 — QR delivery

Implement embedded temporary session-scoped LAN delivery, explicit delivery selection, real QR encoding, mobile download page, grant expiry/revoke, lifecycle cleanup and network error handling. Introduce only dependencies needed for QR/local delivery.

Acceptance: phone on an accessible approved network downloads only selected files with a valid unexpired grant; expired/revoked/wrong-session requests fail; no directory listing/arbitrary paths/other-session assets are exposed. Ordinary session end clears desktop access while prepared independent snapshots remain available for their fixed TTL; explicit revocation, expiry, interface loss and app shutdown end access. Demonstrate download from an actual phone; same-host self-check alone is insufficient. Offline/core local export remains available if LAN delivery fails. Disclose same-network limitations and whether transport is unencrypted. Firewall/client isolation/interface change failures have useful fallbacks. No fake functional QR.

Automated checks: authorization scoping, allowlist/expiry/revocation on every request, safe filenames, request limits and cleanup races. Manual checks: Windows and macOS firewall behavior, actual mobile browser downloads, guest Wi-Fi isolation, interface change and server restart. Do not frame any untested network condition as supported.

## Phase 6 — Stabilization and packaging

Complete platform testing, performance/memory tuning, accessibility, error recovery, Windows packaging and macOS Apple Silicon packaging. Validate installers from clean user accounts/machines, offline assets, signing/notarization when credentials are available, and sustained event operation. Pin release dependencies and retain a license/asset inventory. No auto-updater or cloud service is required to ship the initial offline application.

Acceptance: both complete customer paths pass on supported Windows and macOS targets; installers and native dependencies load on target architecture; camera permissions survive packaged operation; export/cleanup/recovery pass; recorded formats play on intended devices. No unbounded recording buffer, thumbnail cache or canvas allocation. Set measured event-load performance/storage budgets with representative hardware rather than inventing benchmark results. Release checklist reports exact OS/build/architecture/hardware tested and all remaining limitations. Signing and untested OS coverage must be called out if unresolved; commercial release cannot be claimed while critical gates remain open.

## Cross-platform validation matrix

| Target | Proposed intent | Required evidence | Present status |
| --- | --- | --- | --- |
| Windows x64 | Primary Windows package, proposed Windows 11 baseline | Packaged launch, native modules, built-in camera, permissions, codec playback, paths/export/cleanup, DPI/fullscreen | Host inspection only; no app testing |
| macOS arm64 | Native Apple Silicon package | Build on macOS, native arm64 modules, camera usage text/entitlements, permissions, sleep/wake, signed/notarized launch where applicable | No Mac accessed; entirely unverified |
| macOS x64 | Proposed secondary target pending demand | Separate native build/test and same workflow checks | Unverified; scope decision open |
| Windows arm64 | Future candidate only | Native module availability and actual device tests | Not committed |

Confirm exact minimum OS versions against the selected Electron release and dependencies in Phase 1. Do not confuse requirements for compiling Electron itself with the OS requirements for running the packaged application. Development Node and Electron's bundled Node are different compatibility targets. Electron Builder notes that native dependencies and signing impose platform-specific build requirements: [platform build guidance](https://www.electron.build/v26/docs/features/multi-platform-build/). macOS camera access needs usage descriptions and the applicable entitlements; test the packaged binary, not just a browser preview: [Apple authorization](https://developer.apple.com/documentation/bundleresources/requesting-authorization-for-media-capture-on-macos).

## Risk register

| Risk | Mitigation and resolving gate |
| --- | --- |
| Native SQLite/Sharp incompatibility or missing architecture binaries | Exact version matrix, per-platform packaged spike, externalized/unpacked native modules in Phase 1 |
| Duplicate/missing captures due to timers or async retries | Single controller, monotonic deadlines, run IDs, unique shot keys and durable acknowledgements in Phase 2 |
| Camera resolution/permission/device differences | Negotiate and display actual capability; test real packaged cameras and permission paths in Phase 2/6 |
| Video codec failure, memory growth, truncated crash recording | Runtime format probing, chunk backpressure, size budget, independent failure path; preserve stills in Phase 2 |
| Preview/export mismatch, fonts or DPI drift | Shared scene builder/renderer, pinned local assets/fonts and exact-dimension fixtures in Phase 3/4 |
| Product edits unexpectedly share mutable state | Independent assignments/scene IDs and duplication regression tests in Phase 3/4 |
| Private data survives reset or recovery exposes old customers | Per-session roots/authorization, sealed recovery, cleanup race tests and attended policy in Phase 2/4 |
| Disk-full/export interruption | Preflight capacity checks plus actual write-error handling, staged commits, per-item exports and retry in Phase 2/4 |
| Unsafe configuration or imported asset | Schemas, semantic checks, bounded dimensions, no executable templates/external assets in Phase 1/3 |
| Unlicensed portraits/stickers/fonts or over-close branded UI assets | Original/licensed artwork and manifest before shipping initial templates in Phase 3 |
| QR inaccessible at event or exposed on untrusted LAN | Real phone tests, explicit network selection, short expiry/revocation, transport disclosure and local export fallback in Phase 5 |
| Broad commercial scope exceeds one increment | Complete phase gates in order; no printer/admin/cloud scope creep |
| Lack of Mac hardware/signing credentials | Keep platform validation open, schedule Mac build/test access before release; do not claim compatibility from architecture alone |

## Verification and reporting policy

For every implemented phase run the available unit/integration tests, TypeScript checks, lint and production build, and verify real app startup where possible. Record commands, outcomes and blocked checks. Review the target screen sizes and manual scenarios for changed features. Report changed files, known failures, platform limits and reproducible manual instructions. Avoid tests that merely copy the implementation; test invariants and observable failures.

For Phase 0 only, verify the seven files exist, relative document links resolve, Markdown fences are balanced and all fourteen requested planning topics have coverage. No test/typecheck/lint/startup or responsive-layout pass can be claimed without an implementation. The approval record remains pending until the user approves.


## Phase 3 implementation update

Phase 3A–G are implemented: capture correction, draft foundation, assignment, shared rendering, creative tools, My Designs and stabilization. Physical camera, macOS/M5, installer and prolonged-event acceptance remain separate. Phase 4 requires approval and output specifications. No cart, permanent export, QR or printer work has begun.


## Phase 4 update

Phase 4 is implemented for owner review. Camera/visual/export acceptance is owned by the project owner. No installer is required for this review. QR/mobile delivery remains Phase 5 and requires explicit approval. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
