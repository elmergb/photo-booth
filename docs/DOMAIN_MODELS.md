# Domain models and relationships

> Phase 5 current status: version 0.5.0 adds independent temporary QR delivery snapshots and a mobile gallery. Ordinary End Session clears the desktop customer and source session while ready delivery snapshots keep their fixed remaining lifetime. App close, expiry, explicit revocation or interface loss ends access. Permanent exports remain separate. Physical phone acceptance is unverified. See [Phase 5 implementation](PHASE_5_IMPLEMENTATION.md). Older phase notes below are historical where they conflict.

Media/session contracts in src/shared/camera.ts and src/shared/domain.ts and private per-session SQLite schema are implemented in Phase 2. Product editing/cart/export models below remain future contracts. IDs are opaque UUIDs; timestamps use UTC. Configuration and scene documents have explicit schema versions. Cross-entity ownership and compatibility checks are mandatory in addition to shape validation.

## Catalog configuration

| Entity | Core fields | Rules |
| --- | --- | --- |
| ProductDefinition | id, version, name, outputKind, supportedLayoutIds/tags, enabled | Describes intended product, never owns originals or forces a price/printer |
| LayoutDefinition | id, version, name, logicalWidth/Height, exportWidthPx/HeightPx, optional physicalSize/DPI, safeArea, slots, supportedProductIds | Positive finite dimensions, bounded total pixels, matching aspect ratios; explicit bleed/trim if introduced |
| PhotoSlot | id, normalized x/y/width/height, shape, required, defaultFit, zIndex | Unique slot IDs; positive dimensions within allowed bounds; requiredPhotoCount derives from required slots |
| TemplateDefinition | id, version, name, categoryIds, tags, compatibleLayoutIds/tags, slot constraints, assetRefs, lockedNodes, customizationOptions | Appearance only; no executable code; no assumption of one product per template |
| TemplateNode | id, kind, geometry, style, assetRef or text/calendar properties, locked | Only supported renderer primitives; bounded text/path/asset complexity |
| AssetDefinition | id, version, relative location, mediaType, dimensions, license/attribution | Validated local asset root, no traversal or external fetches |
| ApplicationConfig | schemaVersion, mode, timeout/retention policy, storage budgets, locale, defaults | Reject unknown enums/versions and unsafe limits; distinguish proposal from approved policy |
| CameraDefaults | countdownSeconds, shotsPerRound, rounds, mirrorPreview, saveMirrored, videoDefault | Numeric bounds enforced; video consent cannot be implied by a default |
| ExportConfig | permittedFormats, JPEG quality, naming rules, pixel limits, ZIP enabled | No arbitrary filesystem root in customer-editable data; destination chosen by main |

Store favorites as template IDs in local non-media preferences. Whether favorites persist between customers is an explicit decision; provisional behavior is session-local to avoid carrying customer preferences into the next session.

Definitions are loaded from application/camera/products/layouts/templates/export JSON, bundled with valid defaults and overlaid by complete validated writable overrides. Validate duplicate IDs, cross-references, missing assets, dimensions, slot bounds, compatibility intersections, schema versions and maximum complexity. Category IDs cover Retro Computer, Calendar, Vintage, Korean, Y2K, Editorial, Scrapbook, Minimalist, Film and Special Events. Initial examples are Retro Paint, Classic Filipino Calendar, Aesthetic Calendar, Film Club, Scrapbook and Magazine Cover; content completion is a roadmap gate, not a claim that these assets exist.

Layout catalog must cover single portrait, two-photo, vertical three/four-photo strips, identical double strips, 2×2 collage, one-large/three-small and custom slot arrangements. Double identical strips use a declared repeated composition mapping, so corresponding slots reference the same assignment while the sheet has its own export dimensions. Do not infer paper size from slot count. Concrete product dimensions require approval before final asset authoring.

## Runtime entities

| Entity | Core fields | Ownership and behavior |
| --- | --- | --- |
| Session | id, createdAt, lastActivityAt, status, configRevision, retentionDeadline, schemaVersion | Owns all captures/drafts/cart; status active/interrupted/sealed/cleanupPending/cleaned |
| CaptureRun | id, sessionId, settingsSnapshot, expectedCount, completedCount, status, startedAt/finishedAt | Many runs per session; immutable run settings; pause/recovery checkpoint |
| CapturedPhoto | id, sessionId, runId, shotIndex, assetId, pixelWidth/Height, capturedAt, orientation, source, commitState | Immutable original; source real/simulated; unique run shot key; source simulated cannot enter production sessions |
| RecordedVideo | id, sessionId, runId, mediaAssetIds, MIME/container, duration, consentAt, status, segments | Optional; independent success/failure from stills; consent and audio=false recorded |
| CustomizedProduct | id, sessionId, product/layout/template IDs and revisions, definition snapshots, assignments, sceneVersion, scene, revision, previewAssetId | Editable independent creation; can exist before cart; scene references originals rather than embedding them |
| PhotoAssignment | id, customizedProductId, slotId, photoId, crop, filterSettings | Same-session reference; crop center/zoom/rotation/mirroring in canonical units, with documented transform order |
| CustomElement | id, kind, position, dimensions, rotation, zIndex, content/style/assetId, locked=false | Per-product sticker/text/path/shape; no mutation of locked template nodes |
| CartItem | id, sessionId, customizedProductId, quantity, createdAt | Unique draft ownership per item initially; duplicate creates another product; positive bounded integer quantity |
| ExportJob | id, sessionId, selection snapshot, format options, status, itemResults, createdAt | Immutable input revisions; queued/running/partial/succeeded/failed/cancelled; retries address individual results |
| ExportedFile | id, jobId, source reference/revision, format, dimensions, bytes, result, destination reference | Permanent outputs tracked for reporting only; cleanup does not act on destination references |
| DeliveryGrant | id, sessionId, token verifier/reference, approved asset IDs, expiresAt, revokedAt | Phase 5 only; no public filesystem paths; token omitted from logs |

Persist scene JSON with schema version and bound size; table columns cover identifiers, ownership, lifecycle and lookup fields. File assets have lifecycle metadata so filesystem/database crash recovery is explicit. Definitions used in an existing draft are snapshotted or pinned to retained versions; deletion of a catalog entry does not silently corrupt a draft.

## Cardinalities

```mermaid
erDiagram
  Session ||--o{ CaptureRun : contains
  CaptureRun ||--o{ CapturedPhoto : produces
  CaptureRun ||--o{ RecordedVideo : records
  Session ||--o{ CustomizedProduct : owns
  CustomizedProduct ||--o{ PhotoAssignment : contains
  CapturedPhoto ||--o{ PhotoAssignment : reused_by
  CustomizedProduct ||--o| CartItem : added_as
  Session ||--o{ ExportJob : exports
  ExportJob ||--o{ ExportedFile : reports
  Session ||--o{ DeliveryGrant : authorizes
```

Each CustomizedProduct also references one ProductDefinition, one LayoutDefinition and one TemplateDefinition revision. An export may contain original captures and videos with zero CustomizedProducts. A required slot needs a committed same-session photo before export; a draft may temporarily have unassigned slots. Catalog photo count means required slots, not required unique originals.

## Photo reuse and editing invariants

1. Assigning a photo never consumes, moves, deletes or alters it. No global “used” flag disables reuse.
2. An assignment contains its own crop/filter values. Example: Photo 2 can fill a strip slot, calendar and keychain with three different crops; editing any one changes only its product revision.
3. Canonical crop uses source-normalized coordinates and explicit orientation. Apply original orientation normalization, product mirroring/rotation, cover scale and crop translation in one documented renderer transform order. Clamp crops to avoid unintended empty slot areas.
4. Duplicating a cart item deep-copies scene elements, assignments and mutable settings with fresh IDs. It shares immutable originals and immutable definition snapshots. Histories do not alias.
5. Removing a cart item removes only its independently owned draft and derived preview when safe. Captures remain until session cleanup; no media garbage collection based on cart references.
6. Taking more creates another CaptureRun in the same Session. Galleries order by persisted capture order, not a fixed eight images.
7. All service calls validate active-session ownership. Cross-session photo assignment, asset lookup and export fail even if an ID is guessed.
8. Export reads frozen product revisions, not a draft changing during the job. Customer edits create another revision; repeat export must explicitly choose it.
9. Originals remain at negotiated camera resolution; thumbnail generation and editing cannot replace original files. A mirror preview does not imply mirrored capture.
10. Usage indicators derive from distinct product references, with current product usage distinguishable. They are informational, not access restrictions.

## Persistence and versioning constraints

Use foreign keys, same-session repository predicates and explicit transactional checks for ownership across relations. A composite session/id constraint is preferable where it can enforce this directly. Disable arbitrary SQL/extensions from the renderer. Restrict deletion cascades so cart deletion cannot cascade to originals.

Migrations run before customer access and never automatically downgrade. Unknown newer schema versions fail with a recoverable diagnostic rather than destructive reset. Keep metadata migrations and scene migrations versioned separately. Crash recovery reconciles staged file commits before showing confirmed counts. Only acknowledged ready assets are selectable.


## Phase 3 implementation update

DesignDraft schema version 1 includes catalog snapshot, logical assignments, independent crop/filter values, ordered typed text/sticker/path elements, background/calendar settings and revision/status/timestamps. DraftRepository adds drafts and draft_photos tables to the private session database. See [models and limits](DESIGN_DRAFTS.md). Earlier delivery/cart models remain future contracts.


## Phase 4 update

Implemented carts, cart_items, export_jobs and export_items with per-session ownership, draft references, quantities, frozen scene/revision snapshots, individual results and content fingerprints. Schema user_version is 4; existing media/draft tables are retained. Permanent files are outside the database and cleanup roots. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).


## Phase 5 concrete delivery models

DeliverySnapshot privately owns its selected completed file allowlist, source fingerprint and coverage of frozen photo/video IDs and design revisions. GrantRecord owns a credential digest, fixed ready-time expiry, revocation state and bounded active-transfer leases. DesktopGrant exposes the current owner's QR and bounded previews; the mobile manifest exposes only public file ordinals, friendly names, dimensions/format and expiry. Neither browser receives paths, SQLite or editable scene documents. Normal session deletion and temporary snapshot expiry are independent; permanent export records remain a separate purpose.
