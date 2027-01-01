# Shared composition rendering

`src/renderer/features/designs/render.ts` builds the same scene for assignment, the interactive editor, My Designs fallback previews and the final read-only preview. Fabric runtime objects live only in mounted surfaces. SQLite and application stores contain the validated versioned domain document, never live Fabric serialization or DOM nodes.

Fabric **7.4.0 stable** is used through its official browser distribution. The separate scoped browser/core packages were only available as 7.5.0 beta during dependency review. `vendor/fabric-browser` contains unchanged upstream browser JavaScript, declarations, source map, MIT license and npm distribution integrity/provenance. Its restricted manifest excludes server-only dependencies such as node-canvas. See [official Fabric installation guidance](https://www.fabricjs.com/docs/getting-started/installing/) and [upstream source](https://github.com/fabricjs/fabric.js/).

## Coordinates and transforms

Each logical composition is 1000 units wide. Document width is 1000 × repeatCount; height is width/layout.aspectRatio. Layout slots use normalized output coordinates. Template photoArea maps the slot composition into its reserved photo region. Repeated slots reference the same assignment, and each repeated tile uses the same customer objects and decorations. A double strip therefore edits once and renders twice.

The renderer explicitly sets top-left origins for structural/customer objects because Fabric 7 defaults to centered origins. Photos use an explicit centered origin for rotation and cover transforms. CSS dimensions set only the viewport scale. They never determine saved crop/layout coordinates.

Natural, unmirrored worker-generated JPEG previews are capped at 1600 × 1600, using immutable PNG originals as input. The assignment's flip begins with the Phase 2 saved-presentation mirror metadata and is applied once. Gallery thumbnails already carry presentation mirroring; they are not used as the editor source. Photo cover scale accounts for all four clipping corners after rotation. Translation is clamped in image-local coordinates so the required frame cannot expose an unintended gap. Zoom cannot go below cover.

Slots support rectangles, rounded rectangles, ellipse/circle masks and configurable borders. Photo filters act on preview images. Each assignment retains filter name/intensity independently. Slot order and customer object order are separate. The final scene order is background/pattern, configured background layers, clipped photos, style decorations, configured decoration layers, customer elements, protected configured foreground and composition boundary.

Fabric objects and listeners are disposed when surfaces unmount; development Strict Mode disposal also removes the restored DOM canvas. Old scene objects are disposed on reconstruction. Image promises use a small bounded cache and are cleared when the customer session ends. No object URLs are created by the editor. Font loads are shared and retryable. Rendering uses cancellation epochs to prevent an older asynchronous scene from replacing a newer one.

## Six real templates

| Template | Actual implementation |
| --- | --- |
| Retro Paint | Original Pitik Studio window/title, tool strip, protected palette and real clipped customer photo areas. |
| Classic Filipino Calendar | Customer photos, original Pinoy Calendar treatment, month/year grid, correct weekday/month/leap-year computation, optional highlight. |
| Blue Year | Blue editorial background and accurate configurable calendar beneath real photos. |
| Film Club | Real multi-frame composition, film perforations/borders and optional per-photo monochrome. |
| Scrapbook | Paper-toned background, gingham-inspired tape, real photo frames and editable customer stickers. |
| Magazine Cover | Real featured image composition and editable headline/supporting text with display/sans hierarchy. |

Phase 1 template cards remain catalog artwork for selection. They are never substituted for customer photographs in the saved design. These are original functional interpretations; pixel-perfect reproduction of reference art is not claimed. Very tall strip formats reduce the apparent size of title/calendar details; choose a single portrait for the largest calendar/magazine presentation, or use canvas view zoom.

## Adding a template without code

Use the existing catalog override mechanism described in [catalog configuration](CATALOG_CONFIGURATION.md). Copy the complete catalog JSON set into userData/config; add referenced assets beneath userData/assets. Extend a template entry with metadata such as:

```json
{
  "id": "pink-film",
  "name": "Pink Film",
  "categoryIds": ["film"],
  "tags": ["pink", "film"],
  "layoutIds": ["strip3", "strip4", "double"],
  "style": "film",
  "color": "#3c2238",
  "asset": "assets/templates/pink-film.svg",
  "available": true,
  "render": {
    "photoArea": {"x": 0.03, "y": 0.02, "w": 0.94, "h": 0.9},
    "backgroundEditable": true,
    "layers": [
      {"kind": "image", "layer": "foreground", "x": 0, "y": 0,
       "w": 1, "h": 1, "color": "#ffffff", "asset": "assets/overlays/pink-stars.png"}
    ]
  }
}
```

The category ID must already exist or be added to the catalog categories. A transparent local PNG/SVG overlay is loaded as an image, not executable template code. Rect/ellipse/text/image layers can target background, decoration or foreground. Image layers require safe existing local assets. Color remains required on layer records; image layers ignore it. Geometry, references and compatibility are validated; invalid overrides fall back to a known-good/bundled catalog with a warning. A new procedural style or editable template-field type requires code.

The read-only final preview has no selection handles. Its PNG snapshot is a bounded private session thumbnail, not a customer-facing export. Future source-resolution export must consume this domain model and replace preview asset resolution deliberately; it has not been implemented.


## Phase 4 update

Preview derivatives remain at 1600px. Final rendering loads original assets into a separate sandboxed StaticCanvas at configured layout pixels or a bounded larger profile. Vector SVG stickers, local fonts and the shared geometry/layers are used; no UI screenshot or preview enlargement is exported. JPEG uses quality 95 with 4:4:4 chroma. Template selection previews now share these scene definitions. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
