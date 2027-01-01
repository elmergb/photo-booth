# Creative editor

The Theme D editor uses a lavender canvas stage, independently scrolling tools, violet primary actions and the existing ivory application shell. The canvas has Fit/150%/200%/300% view zoom; zoomed compositions can scroll. View zoom never changes saved geometry.

## Tools

| Tool | Implemented behavior |
| --- | --- |
| Photos | Select slot or click photo, replace from session, drag within cover limits, zoom 1–5, rotate, horizontal flip, reset. Alt + wheel zooms a selected photo without taking over ordinary scrolling. |
| Stickers | 24 original local SVG designs, across hearts/stars/pixel/flowers/expressions/ribbons/retro/decorative categories. Add, drag, resize, rotate, duplicate, flip and delete. |
| Text | Add or edit eligible magazine headlines; five local font families; size, color, bold, italic, alignment, rotation, resize, duplication, deletion. Double-click canvas text or use the text field. |
| Draw | Freehand vector pen with color and width, selectable strokes, deletion as a whole-stroke eraser, and confirmed Clear drawing. Drawing remains clipped to the document. |
| Filters | Original, Black & white, Warm, Cool, Vintage, Faded film, Soft portrait and High contrast; optional explicit Apply to all. Intensity for warm/cool/faded/soft/contrast. |
| Background | Template-permitted solid color, six preset colors, dots/grid patterns and reset. Calendar month/year/date highlighting. Protected backgrounds remain locked. |
| Layers | Customer objects forward/backward/front/back, selection and object adjustments. Backgrounds, photo boundaries, template decorations and foreground overlays remain protected. |

Selecting an object reveals the relevant tool. Photo transforms belong to that assignment only. No tool modifies an original, uploads a customer photo or uses a paid API. Soft portrait is a mild tonal treatment; it does not blur/reshape faces.

History is independent per design, bounded to 30 document snapshots, and groups continuous slider/text interactions within 450 ms. Dragging commits on the completed transform; every pointer movement does not create a snapshot. Original image buffers are never stored in history. Ctrl/Command+Z, Y and Shift+Z work outside text-entry controls; Delete/Backspace removes a selected customer object outside typing fields. History is retained when opening another design in the same renderer session, but is not persisted across process interruption.

Template/layout changes ask for confirmation, preserve compatible assignments and customer objects, and show newly required slots. Save as New Design creates an independent copy. Switching into Magazine Cover supplies editable headline/supporting text; existing customer elements remain. A change can be undone. The current design remains unchanged until confirmation.

## Fonts and artwork

| Family | Role | License |
| --- | --- | --- |
| Inter Variable | Modern sans serif | SIL OFL 1.1 |
| Cormorant Garamond | Elegant serif | SIL OFL 1.1 |
| Caveat | Handwritten | SIL OFL 1.1 |
| Press Start 2P | Pixel | SIL OFL 1.1 |
| Bebas Neue | Bold display | SIL OFL 1.1 |

WOFF assets and license files are local npm dependencies. All five are awaited before constructing text, preventing fallback-font measurements from entering the scene. No font CDN is contacted. Latin/Latin-ext bundles cover common Filipino/English accented text; the automated workflow uses “Pitik tayo, mañana!”. Some single-weight display families use Chromium's synthetic bold/italic. Additional scripts are not guaranteed.

The 24 stickers were drawn for this project as SVG paths/shapes; they are not emoji substitutions or downloaded commercial artwork. The asset-generation source is `scripts/phase3-assets.cjs`; do not rerun it over customized configuration. Application artwork retains the project's proprietary license. Fabric itself is MIT; see the vendored LICENSE and PROVENANCE.json.

## Recovery and scope

Save errors remain visible and dirty, with Retry save. A failed image/font decode shows Reload preview and leaves originals intact. Broken My Designs thumbnails fall back to rendering the editable document. Recent edits flush on navigation. Autosave is not permanent customer export.

No pixel eraser, AI beauty processing, unlimited vector editing, arbitrary font upload, cart, download, print or QR is included. Hardware touch/trackpad ergonomics, extensive natural-photo acceptance, macOS and long-event soak testing remain manual review items in [the checklist](PHASE_3_MANUAL_TESTING.md).


## Phase 4 update

Preview now offers Add to cart, followed by permanent Save digital copies. The editor distinguishes session drafts, saved digital copies and newer edits needing another copy. Export uses original-resolution photos and vector stickers while editor previews remain bounded. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
