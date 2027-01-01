# Phase 4 — 0.4.0

The existing camera, gallery, drafts and Fabric editor now lead into a product cart and permanent local saving. No QR, printer, payment, cloud or Phase 5 work is included.

## Customer behavior

- Camera setup has a centered fixed/free shot display, 1/2/3 round buttons, countdown slider/presets, mirror switches and consent-gated video modes. Product counts still derive from logical slots; double strip remains four shots. Camera settings do not reopen the stream.
- My Designs holds editable session creations. Add to cart selects a design for saving; repeated submissions do not duplicate it. Edit/duplicate/remove are available, and deleting a cart-linked draft requires the explicit existing confirmation. Removing a cart item retains its draft and originals.
- Digital-only mode hides unnecessary quantities. `config/export.json` or the validated userData/config/export.json override can enable quantity controls and set their maximum. Quantities remain in private export records; each selected design produces one digital file.
- Save photos works directly from the gallery. Cart offers Save digital copies. Save everything starts with photos/videos and cart-selected designs (or all complete designs when the cart is empty); the customer can change individual selections or select everything.
- A native folder chooser confirms the destination. Cancellation preserves the session. Actual file progress, completion, per-item failures, retry and Open folder are provided. A changed design is marked as needing a new copy. Ending an unchanged, fully exported session does not repeat an unsaved-media warning.
- Template cards and large previews now use the same scene definitions as editing/export, with existing session photographs or the approved local portrait illustration before capture. Development-only simulated media remains clearly marked.

## Image quality and formats

Interactive derivatives remain capped at 1600px. Export renders frozen draft revisions in a separate sandboxed Chromium window using immutable original photo URLs, the shared scene builder, loaded local fonts, target pixel dimensions and vector SVG stickers. It never captures the application window or enlarges the editor preview. Rendering is sequential; resources are disposed after each design. Photo decoding is limited to the current composition, not every original in the session.

- Original photos: exact PNG file copy by default, including natural camera orientation and original dimensions. Optional JPEG conversion uses quality 95 with 4:4:4 chroma; “Match gallery orientation” applies presentation mirroring once.
- Designs: PNG by default; optional JPEG quality 95, flattened onto white if needed. Photos, crops, rotations, filters, fonts, stickers, drawing and template layers share the editor's model. Selection handles are absent.
- Standard dimensions come from the configured layout. Existing strips are 600×1800; double sheets 1200×1800; portrait/keychain/magnet layouts 1200×1500. Existing aspect ratios are preserved. Larger doubles both dimensions, within a 24-megapixel limit. These are digital profiles, not verified physical insert/print measurements.
- Video: byte-preserving copies of finalized recordings, retaining WebM/MP4 extensions and per-shot photo numbering. No transcoding or universal mobile MP4 compatibility is claimed.

## Permanent-file safety

Exports go into a unique Pitik folder named from session creation time, with only required Original Photos, Designs and Videos subfolders. Internal IDs, database files, thumbnails, paths and manifests are not included in customer files.

The worker checks active-session ownership, destination real paths, protected application/session roots, free space, frozen revisions and output dimensions. Generated private partial files are verified and flushed before publication. Existing destination files are never overwritten or deleted. NTFS/APFS hard-link publication is exclusive and atomic. Filesystems without hard links use exclusive copy: a drive interruption can leave an incomplete final copy, which is reported as failed; retry uses a fresh name and preserves the existing file. Such removable-drive fault handling still needs owner acceptance.

Each file result is recorded independently. Failed designs/videos do not discard successfully saved photos. Failed items remain retryable. Export work blocks session cleanup and settles before renderer interruption handling. End Session removes private media, drafts, cart and destination history, and never traverses permanent export folders. A new customer cannot reopen the previous customer's export destination through the app.

The non-destructive per-session migration adds carts, cart_items, export_jobs and export_items (user_version 4). Cart items reference drafts; export jobs retain frozen scene/revision/quantity metadata privately. Content fingerprints prevent status-only autosaves from causing false unsaved warnings. No image blobs are stored in SQLite.

## Verification and owner checklist

TypeScript and ESLint passed; all 114 tests passed, including the 102-test baseline. Production build passed. The synthetic automatic-capture regression passed with continuous/per-shot recording, pause/resume, mirror metadata and cleanup. The practical export smoke passed byte-preserving 3200×2400 originals/WebM, cancellation, 2400×3000 PNG fine detail, JPEG dimensions, identical double strips and export survival after End Session. One short packaged offline export check passed; all 42 packaged build files match the current build. Tests use synthetic images larger than 1600px and a real synthetic-canvas MediaRecorder clip; no physical camera or person is recorded. No resolution-by-resolution screenshot campaign or long benchmark was performed.

- [ ] Test actual capture, centered controls, mirror/sound, consent, pause/resume, camera switching and fullscreen.
- [ ] Create/edit/reuse several designs; add/remove/duplicate cart items and check navigation and selected states.
- [ ] Save selected originals, designs and videos; inspect crops, fine detail, text, filters, calendars and orientation in PNG/JPEG.
- [ ] Try a removable drive, cancel selection, retry after failure, and verify existing files remain intact.
- [ ] Modify an exported design, save a new copy, then End Session and confirm permanent files remain.

Known limits: physical camera/display/image-quality acceptance, actual unplug/full-drive fault injection, installer operation and macOS are owner checks. Physical dimensions remain provisional. Crash-interrupted session recovery still follows the existing private retention policy; there is no new recovery dashboard. No installer is generated for this review; use the unpacked executable. Phase 5 requires explicit approval.

## Run

`release/phase4/win-unpacked/Pitik.exe`

In a compatible Node 24.15+ terminal: `npm run dev`. On this machine, use cmd.exe:

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

Evidence: [critical workflow](phase4-smoke.json), [packaged offline export](phase4-packaged-smoke.json), [build-file equality and preserved releases](phase4-package-check.json), [capture regression](phase4-capture-regression.json). No known blocking implementation defect remains; owner acceptance is still required.
