# Architecture

> Phase 5 current status: version 0.5.0 adds independent temporary QR delivery snapshots and a mobile gallery. Ordinary End Session clears the desktop customer and source session while ready delivery snapshots keep their fixed remaining lifetime. App close, expiry, explicit revocation or interface loss ends access. Permanent exports remain separate. Physical phone acceptance is unverified. See [Phase 5 implementation](PHASE_5_IMPLEMENTATION.md). Older phase notes below are historical where they conflict.

Approved architecture; Phase 2 camera/media foundation implemented. See CAMERA_ENGINE.md and SESSION_STORAGE.md for current controller/worker contracts. Supporting contracts are in [Domain models](DOMAIN_MODELS.md); delivery gates are in [Development roadmap](DEVELOPMENT_ROADMAP.md).

## Process boundaries

Use one desktop application and one repository, without a remote backend or microservices.

```mermaid
flowchart LR
  R[React renderer: UI, capture controller, Fabric editor] --> P[Restricted preload contracts]
  P --> M[Electron main: session authorization and orchestration]
  M --> W[Local worker: SQLite and Sharp jobs]
  W --> S[Private session media and database]
  M --> E[User-selected permanent export folder]
  M --> L[Phase 5 temporary LAN delivery]
```

Renderer owns MediaDevices, video elements, MediaRecorder and a single capture controller outside screen component lifecycles. React mounts subscribe to the controller; they do not start timers or duplicate capture sequences. Renderer owns editable views and Fabric interaction, while shared domain rules validate compatibility. Zustand holds lightweight projections; acknowledgements from storage determine durable state.

Main owns BrowserWindow lifecycle, origin checks, permission handling, private storage roots, session authorization, file dialogs, recovery and cleanup. Preload exposes named typed operations, never raw IPC, Node, SQL, arbitrary paths or shell commands. A local worker owns the SQLite connection and queued processing so synchronous database work and Sharp jobs do not block the UI/main event loops. Start with one queue and bounded concurrency; add processes only if profiling warrants them.

Shared modules contain plain domain data, runtime schemas, compatibility checks, geometry and capture transitions. They import no Electron, React or filesystem APIs. Feature components depend on contracts rather than platform implementations.

## Proposed folders

The following Phase 0 target structure remains a roadmap. Phase 2 uses src/main/media for the worker/service, src/renderer/features/camera for capture, and features/gallery for session viewing. Future editor/cart/delivery modules are not created merely as placeholders:

```text
README.md
docs/                       # These living planning documents
src/
  main/
    index.ts                # Secure window and app lifecycle
    ipc/                    # Named handlers, validation, authorization
    services/               # Sessions, exports, config, cleanup; LAN in Phase 5
    persistence/            # SQLite repositories and versioned migrations
    media/                  # Native processing worker entry and job contracts
    platform/               # macOS permissions, OS dialogs and lifecycle
  preload/index.ts          # Bundled, sandbox-compatible context bridge
  shared/
    domain/                 # Models and pure business rules
    contracts/              # Request/response/error schemas
    configuration/          # Schemas, validation and version handling
    rendering/              # Geometry and canonical scene specifications
  renderer/
    app/                    # Shell, navigation, composition and store wiring
    design-system/          # Tokens, CSS, primitives, accessible states
    features/
      welcome/
      products/
      layouts/
      templates/
      camera/               # Capture controller, real and development adapters
      gallery/
      assignment/
      editor/
      cart/
      delivery/
    rendering/              # Fabric scene adapter and export surface
  workers/                  # Worker implementation shared with main job routing
config/                     # Bundled validated defaults
  application.json
  camera.json
  products.json
  layouts.json
  templates.json
  export.json
assets/
  templates/
  stickers/
  frames/
  fonts/
  sample-photos/            # Development-only licensed simulated media
tests/
  unit/
  integration/
  e2e/
build/                      # Packaging icons and macOS entitlements
```

Use one package manifest and lockfile, separate main/preload/renderer TypeScript configurations and explicit bundles. Externalize native dependencies from renderer/build transforms. Keep tests near features if that is clearer; reserve integration/e2e folders for multi-boundary checks.

## Restricted service contracts

Examples of planned operations: `session.create`, `session.recover`, `capture.commitPhoto`, `recording.appendChunk`, `product.saveDraft`, `cart.update`, `export.chooseDestination`, `export.run`, `session.end`. Requests include a session-scoped handle, request ID and validated bounded payload. Main validates sender frame/origin, active session ownership, identifiers, enums, lengths, dimensions and byte limits. Renderer cannot select a private filesystem path. Response envelopes carry typed recoverable errors and correlation IDs without leaking private paths.

Bounded media transfer uses chunk acknowledgements/backpressure. Main maps opaque asset IDs to files under the active root. An application media protocol validates each asset's owning session; it cannot resolve general URLs or traversal paths. Range access is limited to approved media where needed for video playback.

Set contextIsolation=true, nodeIntegration=false, sandbox=true, webSecurity=true. Bundle preload to avoid Node assumptions in a sandbox. Load only packaged local UI through a registered secure application origin; loopback Vite is development-only. Use a restrictive CSP, no remote scripts/fonts, no arbitrary navigation/popups and no unrestricted external URL opener. Permission check/request handlers allow camera only for the trusted UI, with audio disabled. Revalidate protocol/IPC senders and ownership even for a compromised renderer. See [Electron security guidance](https://www.electronjs.org/docs/latest/tutorial/security).

## Capture state machine

Use a small pure reducer with explicit effects and a monotonic clock, not a UI-driven setInterval loop. One controller owns one active run ID and abort signal. Settings are validated and frozen for the run: countdown 3–15 seconds, shots 1–8 per round, rounds 1–3, expected count = shots × rounds (maximum 24).

| State | Event / guard | Transition and effects |
| --- | --- | --- |
| idle | Open setup | requestingCamera; request permitted video stream |
| requestingCamera | Valid nonzero video frame ready | ready; show negotiated resolution |
| requestingCamera | Denied/unavailable/busy | recoverableError; explain next step |
| ready | PLAY; no run active, storage available | countdown; allocate run, optionally start consented recorder |
| countdown | Deadline reached; matching run ID | capturing; claim unique shot key |
| countdown | Pause | paused; store remaining duration, pause recording |
| capturing | Frame encoded | persisting; submit original with idempotency key |
| capturing / persisting | Pause requested | Finish or reconcile this in-flight shot, then paused before next countdown |
| persisting | Durable acknowledgement | Append confirmed thumbnail, increment completed count; feedback |
| feedback | More shots remain | countdown for next shot/round, no customer click |
| feedback | Pause requested | paused before next deadline |
| feedback | Target count met | finishing; stop/finalize recording independently |
| paused | Resume and stream healthy | countdown with retained duration; if between shots, full next countdown |
| any active state | Cancel request | Freeze scheduling, pause recorder, show confirmation |
| cancel confirmation | Keep taking photos | Return to safe paused state; explicit Resume |
| cancel confirmation | Confirm cancel | cancelling; invalidate timers, settle in-flight write, finalize playable video if possible |
| finishing / cancelling | Media finalization settled or bounded timeout | completed / cancelled; gallery of all durable photos |
| any active state | Capture/storage/device failure | recoverableError; abort scheduled work, preserve durable photos and reconcile pending key |
| recoverableError | Retry and preconditions restored | ready/paused at next uncommitted shot; never silently redo an acknowledged shot |
| active / paused | Suspend, renderer loss or app interruption | Mark interrupted; stop scheduling; require explicit recovery and fresh camera consent where needed |

`cancel confirmation` is a controller substate, not a separate camera stream. A pending OS write cannot always be undone; confirmed cancellation may include its successfully saved photo. Show the resulting actual count.

Every scheduled callback carries run ID and expected state. Ignore stale callbacks. PLAY is accepted only once from ready. Unique `(sessionId, runId, shotIndex)` persistence constraints plus request IDs make retries idempotent. Do not advance the completed count before durable acknowledgement. A failed acknowledgement is reconciled by key before retry, preventing duplicates after a timeout. Hold one shot in flight; countdown begins only after save and brief feedback. Inject clock/camera/storage adapters for deterministic tests including remount and rapid-click cases.

Pause at a countdown preserves remaining time; pause during a capture waits for that shot's commit. Shot/round indicators derive from the run index and frozen settings, not independent mutable counters. Release device tracks on leaving camera when no run needs them. Gallery can reopen setup to append a new run without resetting the session.

Video is an orthogonal state: off, starting, recording, paused, finalizing, saved, failed. No microphone tracks are requested. Consent is per run and defaults off. Probe `isTypeSupported`, then handle constructor/start/error failures. Append chunks with backpressure; do not retain an entire event's recording in renderer memory. Timeslice chunks may not be individually playable; record ordering and finalization metadata. If recorder pause/resume is unreliable, end a segment and transparently expose multiple segments. Failure shows a warning but never invalidates stills. A truncated last segment after a crash is not promised recoverable. See [MediaRecorder format probing](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static).

## Layout, template and editor rendering

Represent composition in canonical output coordinates. Each layout defines width/height, pixel export size, optional physical dimensions/DPI metadata, safe area and named slots using normalized coordinates. Each slot has a clipped photo area and cover/crop transform. Products, layouts and templates remain separate; compatibility is checked by product support, layout family/tags, slot count and aspect constraints. A portrait template cannot silently stretch to a strip.

One scene builder combines the pinned layout/template revision, photo assignments and canonical custom elements. The Fabric adapter renders both gallery previews and full-resolution exports, applying a global scale only. Use a bounded hidden rendering surface with no preload privileges or native API access for export. Load original images at export resolution, wait for fonts/assets and canvas completion, then encode PNG or hand the rendered raster to Sharp for JPEG/metadata. Avoid independently rebuilding decorations in Sharp; it would introduce preview/export divergence. Validate actual output dimensions before marking success. Pixel ceilings and sequential export jobs limit memory; reject oversized configuration before allocating canvases.

Templates are declarative, not executable JavaScript or arbitrary HTML/SVG. Supported primitives: images from validated asset IDs, safe text, shapes, calendar grids, borders and locked decorative groups. New configurations can combine existing primitives; a new primitive requires application code. Sanitize any permitted vector import; reject external references/scripts. Snapshot or content-version assets used by a draft so changing configuration does not change an existing product unexpectedly.

Calendar nodes generate dates from chosen month/year and week-start/locale with pure date logic; test leap years and month boundaries. No fixed sample dates ship. Product customization stores the selected month/year. Licensed fonts are local and loaded before preview/export.

Editor state is a versioned application scene model, with Fabric serialization treated as an adapter detail. Locked structure is excluded from selection/edit controls and regenerated from trusted definitions on load. Per-product commands support bounded undo/redo, stickers, editable text/font/color, background, filters, freehand paths, selection, drag, resize, rotation, crop/reposition, delete, duplicate and layer changes. Changing products switches independent histories. Autosave debounces edits; finishing/edit navigation waits for an acknowledged checkpoint. Reset restores that product's starting scene after confirmation.

## Persistence, privacy and lifecycle

Use Electron userData for private data, never the executable/resources directory. Resolve packaged defaults read-only; validate user overrides in `userData/config` and assets in `userData/assets`. Write override files atomically, reject unknown schema versions and invalid cross-references, and keep the previous good configuration on failure. Report errors with configuration field locations. No live configuration changes during an active capture; a session pins the relevant versions.

Proposed runtime structure:

```text
userData/
  config/                   # Writable validated overrides
  assets/                   # Validated imported licensed assets
  sessions/<sessionId>/
    session.sqlite          # Per-session metadata and draft checkpoints
    originals/              # Immutable frame captures
    thumbnails/             # Regenerable derivatives
    video/                  # Chunks, segments and final recording
    projects/               # Versioned editable scene snapshots
    staging/                # Incomplete private writes/exports
```

Per-session databases reduce accidental cross-session queries. Only the active session connection is exposed to services. Create IDs with established platform random UUID facilities; no custom cryptography. Enforce ownership on every relation and file request. Media is stored as files; SQLite stores relative IDs/metadata, not huge blobs. Enable foreign keys and transactions, use migration versions and a single writer. Checkpoint/close WAL safely before cleanup. Metadata records can link staging/ready/failed states.

Durable photo commit: allocate shot record/key, write a bounded `.partial` file in the owning session directory, close/flush as supported, atomically rename, commit ready metadata, then acknowledge. Database and filesystem are not one transaction: startup reconciliation resolves pending records and orphans by the allocated key. Recovery is conservative and never silently overwrites originals. Preserve full negotiated resolution, with mirror preview separate from saved-image policy. Do not promise camera sensor resolution higher than the stream delivers.

Do not log photos, video, access tokens or private customer paths. Avoid localStorage for media/session recovery. Device permissions, object URLs, canvas caches, stream tracks, store state and protocol authorizations are cleared on session end. OS-user permissions protect private directories where supported; this does not isolate customers from an administrator or another process running as the same OS user. Disk encryption at rest is not claimed. Strip unnecessary metadata on flattened exports; byte-for-byte original copies retain source data and are labeled as originals.

Proposed privacy defaults pending approval: inactivity warning after 10 minutes of customer inactivity outside active capture/export, 60-second opportunity to continue, then session end; ended sessions immediately leave customer access and are queued for cleanup. Interrupted sessions remain sealed for up to 24 hours for attended recovery. A fresh customer must never see a recovery thumbnail or previous media. Until an operator recovery control is agreed, keep recovery inaccessible in the customer flow rather than inventing an admin dashboard.

Cleanup is idempotent and restricted to resolved application-owned session roots. Reject symlinks/reparse-point escapes and never follow an arbitrary stored path. Detach active-session access while retaining only ready independent delivery snapshots until their existing expiry; stop recording/streams, drain or cancel writes, close SQLite, clear UI, tombstone the session and delete private files with retry on locks. Retry sealed cleanup on next startup before admitting customers. Normal deletion is not guaranteed forensic erasure, particularly on SSDs. Retention policy and storage ceilings remain configurable.

Permanent exports use a native destination dialog and live outside temporary session roots. Reject destinations inside managed temporary storage. Use collision-safe names, temporary output writes, manifest and completion checks; preserve completed outputs when another item fails. User-requested overwrite needs explicit confirmation. Export cancellation/failure must not delete an existing destination file. Session cleanup never traverses export destinations.

## Local delivery, Phase 5 only

After local export works, an embedded server may publish an explicit allowlist of one session's chosen delivery copies. An unpredictable token from established platform APIs identifies a short-lived grant; expiry, revocation and snapshot membership are checked per request. Ordinary session end does not revoke a prepared independent snapshot. Bind only to the user-approved interface, expose no directory listing/path parameters, validate file IDs and impose request limits. Support image/video downloads and safe filenames; mobile page uses no remote assets.

Use a real reachable address before displaying a QR. Same-network reachability, firewalls, guest Wi-Fi/client isolation and interface changes can prevent access. A desktop self-check does not prove phone reachability; show that limitation and always retain local export. Plain HTTP LAN delivery is not confidential against network observers; propose trusted private LANs only, explicit disclosure, and a later separately reviewed TLS option if required. Do not claim the token makes transport encrypted. Expire/revoke links and remove delivery copies on cleanup without touching permanent exports.


## Phase 3 implementation update

The editor lives in src/renderer/features/designs, its validated domain in src/shared/design, and SQLite/resource services in src/main/design. The existing media worker handles typed draft operations; preload remains restricted. Fabric instances stay outside stores and persistence. See [renderer](RENDERING_ENGINE.md) and [draft architecture](DESIGN_DRAFTS.md). The private pitik scheme enables canvas CORS with a trusted initiator check and trusted-origin response headers; active-session authorization/path containment remain mandatory. Sandbox, web security and context isolation stay enabled. See [Electron protocol documentation](https://www.electronjs.org/docs/latest/api/protocol/).


## Phase 4 update

The existing media worker now owns cart/export tables and file publishing. Main owns the native destination picker and an isolated sandboxed Chromium renderer using the shared Fabric scene builder with original assets. Only that renderer can call its task/completion IPC; the regular UI cannot submit filesystem destinations. No server or new image-rendering dependency was added. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
