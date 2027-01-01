# Photo assignment and reuse

Phase 3 uses the actual session photographs from Phase 2. A photo belongs to the session, not to a product. Assigning it adds an opaque photo ID to a design; it never consumes, moves, overwrites or duplicates its source file.

## Customer workflows

1. **Product first:** Welcome → Choose a Product → product → layout → template → camera → Play → session gallery → Build My Design → assignment → editor → preview → Save Design.
2. **Photos first:** Welcome → Just Take Photos → camera → gallery → Create a Product → product/layout/template → assignment of existing photos. No second camera visit is required.
3. **Another product:** My Designs → Create Another Product → choose composition → reuse any existing photo → customize and save independently.

Assignment offers click-to-fill, explicit slot selection/replacement, drag-and-drop, removal, up/down swapping, and Auto fill. Auto fill uses unused available photos without silently repeating them. Customers can explicitly reuse a photo in multiple slots. An incomplete required layout cannot advance to the editor/final confirmation. Taking more photos keeps the current design and assignments.

The numbered gallery shows how many designs reference a photo. Used photos remain selectable. A strip can use Photos 1–4 while a keychain and calendar both use Photo #2. Each reference has its own crop, zoom, rotation, flip and filter. Editing/deleting the keychain leaves the strip, calendar and original Photo #2 intact.

## Fixed capture correction

`src/shared/capture-policy.ts` calculates shots from unique logical assignments in the selected layout. A repeated physical slot points to its primary slot; the double four-photo strip requires **4 shots**, although it has eight physical frames. Single, pair, three, four, grid and feature compositions derive their counts from configuration.

Product-first Camera Setup displays the layout name, miniature layout, read-only shots and calculated total. Rounds remain 1–3; countdown remains 3–15 seconds. Sound, mirroring and consented silent recording remain adjustable. Just Take Photos keeps adjustable 1–8 shots and its independent preferences.

The binding is separate from mutable UI state. The capture controller validates it on Play, and the serialized media worker validates it again before creating a run. Changing the selected layout updates the binding; stored free-capture preferences cannot override it. Additional runs retain their original capture mode. Creating products from a photo-first gallery does not change free capture into product-bound capture.

## Boundaries

Captured photo count, required logical slots, distinct source photos, repeated compositions and future product-copy quantities are separate concepts. Phase 3 has no physical fulfillment, cart quantity or permanent export. Save Design retains an editable temporary design only until the session ends.
