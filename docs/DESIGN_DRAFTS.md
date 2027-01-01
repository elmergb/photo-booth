# Session design drafts

`src/shared/design/model.ts` defines schemaVersion 1 documents. Each includes draft/session UUIDs, product/layout/template IDs, a validated structural catalog snapshot, name/status/revision/timestamps, logical photo assignments and independent crop/filter transforms, ordered text/sticker/path objects, background/pattern and calendar settings. There are no embedded originals or executable Fabric documents.

Runtime limits are 24 designs per session, 100 customer objects per design, 500 characters per text object, 1200 points per stroke, 700,000 characters per serialized document and bounded dimensions/transforms. IDs, fonts, colors, asset paths and local sticker references are allowlisted/validated. Assignment photos must be ready originals in the active session. The worker compares structural snapshots to the approved loaded catalog, preventing the client from altering protected geometry.

## Database and ownership

The existing per-session SQLite database gains:

```sql
CREATE TABLE drafts (
  id TEXT PRIMARY KEY,
  sessionId TEXT REFERENCES sessions(id),
  document TEXT NOT NULL,
  revision INTEGER NOT NULL,
  previewAssetId TEXT REFERENCES assets(id)
);
CREATE TABLE draft_photos (
  draftId TEXT REFERENCES drafts(id) ON DELETE CASCADE,
  slotId TEXT,
  photoId TEXT REFERENCES photos(id),
  PRIMARY KEY(draftId, slotId)
);
```

Tables are created lazily on the first draft operation. No migration of unrelated/global databases is required. The worker serializes operations; foreign keys remain enabled. The relational references support future delivery processing while the validated document is the editable source of truth. Deleting a draft removes its reference rows and private preview only. Original photos have no cascade from a design.

## Saving and navigation

`DesignController` debounces edits for 650 ms and tracks dirty tokens independently from optimistic database revisions. Edits during an older write remain dirty and retain the returned revision. Undo restores content using the current acknowledged revision. Navigation flushes pending changes; thumbnail Save Design waits for worker acknowledgement before entering My Designs. Write failures remain visibly dirty and can retry. They never show a successful acknowledgement.

The repository checks storage reserve, validates image format/size/pixels and writes a generated-name bounded preview. Draft JSON and photo-reference updates are transactional. A new edit invalidates an older saved thumbnail so My Designs never deliberately presents a stale composition. Replacement/removal cleans obsolete previews. A database failure removes the newly written preview. The filesystem/database boundary is not a single crash-proof transaction; interrupted-session retention/cleanup remains the Phase 2 policy.

Pending writes settle before explicit session cleanup. Ending the session disposes surfaces, clears histories/image references, revokes media authorization and removes/seals the same private session directory containing drafts, media and previews. Real pointer/drag/draw/keyboard activity counts for inactivity; autosave does not count as activity. A pending write temporarily suppresses unsafe cleanup without resetting the activity clock.

Draft restoration means opening a saved design again **within the current active session**. Restarting/crashing the application seals the previous customer's session; this phase does not provide a customer-facing crash-recovery browser. Save Design does not survive normal End Session and is not permanent delivery. See [session storage](SESSION_STORAGE.md) for retention, deletion failure and operator recovery limitations.

## Local sticker additions

Copy the bundled `config/stickers.json` into userData/config/stickers.json, retain schemaVersion 1 and existing entries, and append:

```json
{"id":"rose-ribbon","name":"Rose Ribbon","category":"Ribbons",
 "asset":"assets/stickers/rose-ribbon.svg"}
```

Place original/licensed inert SVG artwork at userData/assets/stickers/rose-ribbon.svg. IDs must be unique lower-case slugs. Asset paths must remain below the allowed assets root. Restart the app to load changes. Missing/invalid definitions show a warning and use the last valid or bundled sticker library. No source code change is needed for another compatible local sticker.


## Phase 4 update

My Designs remains session editing storage. Cart references selected drafts without copying sources. Adding from Preview persists edits first; cart views read the latest persisted scene. Deleting a cart-linked draft requires confirmation and removes its cart reference; removing a cart item preserves the draft. Permanent exports freeze revisions and are independent of draft cleanup. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
