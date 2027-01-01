# Customer workflow

> Phase 5 current status: version 0.5.0 adds independent temporary QR delivery snapshots and a mobile gallery. Ordinary End Session clears the desktop customer and source session while ready delivery snapshots keep their fixed remaining lifetime. App close, expiry, explicit revocation or interface loss ends access. Permanent exports remain separate. Physical phone acceptance is unverified. See [Phase 5 implementation](PHASE_5_IMPLEMENTATION.md). Older phase notes below are historical where they conflict.

Welcome, catalog selections, camera, automatic capture, video and gallery are implemented through Phase 2. Assignment/editor/cart/export/QR steps below remain future target behavior. See [Architecture](ARCHITECTURE.md) for capture transitions and privacy boundaries.

## Product-first path

Welcome → Choose a Product → Product Selection → Layout Selection → Template Gallery → Camera Setup → Automatic Capture → Session Gallery → Photo Assignment → Creative Editor → Preview Design → Product Cart → Local Export → Optional QR Delivery → End Session.

Product selection shows supported output concepts without invented prices or a printer requirement. Layout selection filters compatible arrangements and shows required slots, output aspect ratio and dimensions. Template selection preserves the reference's searchable left gallery and large right preview. Search, category and favorite filters combine; empty results include a clear reset. Selecting a template updates the preview; “Use this design” confirms it. Category coverage can grow incrementally without implying every category already has an asset.

The configuration catalog supports Photo Strip, Double Photo Strip, Classic 4R, Single Portrait, Polaroid Style, Photo Keychain, Photo Magnet, Calendar, Wallet Size and Digital Collage. Product naming describes an intended output; keychain/magnet exports are still digital designs, not fulfilled physical items.

Before capture, show how many photos the layout needs and the customer's configured sequence total. If the total is smaller, explain that photos can be reused or more can be taken; do not secretly change settings or duplicate assignments. After capture, assignment is explicit, with optional visible autofill. Customers can replace/reorder slots or reuse one original in several slots and products. Continue requires all mandatory slots assigned, not necessarily distinct originals.

## Photo-first path

Welcome → Just Take Photos → Camera Setup → Automatic Capture → Session Gallery.

Gallery offers three independent actions:

1. **Save digital copies**: choose originals and available video, export locally, then optionally end the session. No product or cart is required.
2. **Create a product**: product → layout → template → assign existing photos → edit → preview → cart → export. Skip camera setup when existing photos suffice; taking more is optional.
3. **Take more photos**: camera setup → automatic capture → return to the same gallery, appending a new run and preserving all previous photos and products.

Get QR code opens explicit media selection, then private-network approval and a real temporary code. Save everything can switch to QR download or Save to computer. See the Phase 5 guide for connection steps and independent delivery expiry.

## Setup and automatic capture

Setup requests camera access when needed and offers available devices, preview, countdown (3–15 seconds), shots per round (1–8), rounds (1–3), mirror preview and optional video consent. Defaults: 5 seconds, 4 shots, 2 rounds, mirror preview on, video off. Show “4 shots × 2 rounds = 8 photos” using actual settings and negotiated resolution. Microphone audio is off and not requested.

PLAY starts one run. Show remaining countdown, shot/round progress, feedback and confirmed thumbnails. Advance between shots and rounds automatically. Pause/Resume and Cancel are available; a pause during a save settles that shot before stopping. Cancel opens confirmation while capture scheduling is frozen. Confirm preserves saved photos and returns to gallery; dismiss returns to paused state with Resume. A zero-photo cancelled run returns to setup or an empty gallery with a take-photos action.

Permission denial shows steps to re-enable access; unavailable/busy/disconnected cameras offer retry or device selection. Capture/storage failure preserves completed photos, explains whether retry is safe and allows gallery; digital export remains Phase 4. A video warning does not stop still capture unless storage or the shared camera stream is affected. Unplug, sleep and app interruption never silently resume capture. See the state machine for idempotent recovery behavior.

## Assignment, editor and cart

Assignment displays original thumbnails with actual capture numbers and usage indicators such as “Used in 2 designs.” Usage does not disable selection. Crop and filter belong to the slot's assignment; the source stays unchanged. Changing a layout/template revalidates assignments and warns before discarding incompatible edits. Returning to gallery does not lose the draft.

Editor provides a large live preview, undo/redo and Stickers, Text, Draw and Filters tool tabs. Select objects to move, resize, rotate, duplicate, delete or change layers. A photo edit mode controls cover/crop/reposition independently. Text supports font, size and color; drawing uses bounded paths; background color is editable where the template allows it. Required layout structure stays locked. Reset needs confirmation. Preview Design shows the intended output and resolution, then Add to Cart saves the editable draft and preview.

Cart items show product, layout/template, thumbnail, quantity and edit/duplicate/remove actions. Duplicate makes an independent draft while retaining shared original references. Remove deletes that item/draft when unreferenced, never an original. Add Another Product reuses the gallery; Take More preserves the cart. Quantity records intended copies; local export defaults to one file per design with quantity in the manifest, pending the decision register. No prices, checkout or payment workflow.

## Local export and optional delivery

Export can include selected original photos, flattened designs in PNG/JPEG, and supported recorded video. Show exact format, output pixels and available media. Source files remain unchanged. A native folder picker selects a permanent destination; export creates an organized session folder with originals/designs/video subfolders and a manifest. Editable customer project export is not initially promised; internal editable checkpoints remain separate from flattened images.

Report successful and failed items individually; retry failed items without discarding completed files. Disk-full, unavailable destination and user cancellation keep the session intact. Optional ZIP can package the same approved files in Phase 4 if justified; it must not be necessary for export. Never rename WebM bytes to MP4 or display a fabricated download link.

After saving, offer another design, more photos, return to gallery or End Session. Phase 5 adds temporary mobile delivery of explicitly selected copies with expiry/revoke controls. If unavailable, explain the network issue and keep local saving available.

## Navigation and session end

The header has PITIK branding, contextual back, progress only where meaningful, and a route to the active gallery/cart. Progress derives from the branch and existing captures; the references' eight-step count is decorative guidance, not a universal rule. Back preserves drafts, except leaving an active capture requires the cancel flow. Exit/reset always confirms because temporary customer media may be deleted.

End Session warns about unexported media, confirms explicitly, stops camera/recording, revokes delivery, seals the session, clears customer-visible state and queues private cleanup. Exported files remain untouched. Welcome then starts an isolated session. Inactivity warns before the same end flow; active capture/export suppresses the timeout. Interrupted recovery is attended and never exposes previous customer thumbnails at Welcome.

Keyboard order follows the task. Enter/Space activate focused buttons; Escape closes non-destructive dialogs or pauses before exit confirmation; Delete removes only a selected editable object while the editor canvas is focused. No global shortcuts fire while typing. Focus moves into dialogs and returns to the trigger on close. Fullscreen has an obvious reversible control. Touch does not require hover-only actions.


## Phase 3 implementation update

Product-first customers continue through Build My Design without reselection. Photo-first customers create products from existing media without recapture. My Designs supports independent reuse, continued editing, duplication and confirmed deletion. Save Design is temporary. See [detailed workflows](PHOTO_ASSIGNMENT.md).


## Phase 4 update

Preview → Add to cart → Save digital copies → select files/options → native destination chooser → actual progress → completion/Open folder. Gallery Save photos needs no product/cart. Save everything permits mixed selections. Saved copies survive End Session; newer design edits require another copy. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
