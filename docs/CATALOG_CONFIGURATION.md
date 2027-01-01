# Catalog configuration

> Phase 3 current status: version 0.3.0 implements fixed product shot counts, actual photo assignment, independent session drafts, the Fabric creative editor and shared preview. Earlier roadmap/Phase 1–2 prose below is historical where it conflicts. See [Phase 3 implementation](PHASE_3_IMPLEMENTATION.md) for verification and remaining manual acceptance. Phase 4 has not started.

Bundled defaults: `config/application.json`, `products.json`, `layouts.json`, `templates.json`. Zod and semantic validation in `src/shared/catalog.ts` define the executable contract. Main loads the files and sends only validated data through preload. Templates are data, never executable scripts.

Electron uses its platform-specific `app.getPath('userData')` directory, with a writable `config` subdirectory and optional `assets` tree. To override the catalog, copy **all four** bundled JSON files into that config directory and edit those copies. Restart the app to reload. Resources inside an installed application are read-only defaults. A successful complete override is atomically saved as `catalog-known-good.json`. Invalid overrides fall back to that snapshot, or bundled defaults when none exists, with an expandable warning. Invalid bundled defaults cause a startup error rather than unsafe data loading. First launch works with no overrides.

`application.json` currently requires `schemaVersion:1`, a title and `printing:false`. Printing cannot be enabled by configuration in Phase 1. Products expose only digital delivery. New renderer primitives or physical capabilities need source changes and a later phase.

## Add a category and template

In `templates.json`, add `{ "id": "celebration", "name": "Celebrations" }` to `categories`. Add a template to `templates`:

```json
{
  "id": "party-paper",
  "name": "Party Paper",
  "categoryIds": ["celebration"],
  "tags": ["party", "warm", "paper"],
  "layoutIds": ["single"],
  "style": "scrapbook",
  "color": "#f8dbca",
  "asset": "assets/preview-images/portrait.svg",
  "available": true
}
```

Supported Phase 1 styles: paint, calendar, blue, film, scrapbook, editorial. A template's compatible layouts must exist. Category filters show only categories with available content compatible with the active layout; All and Favorites are interface filters, not catalog categories. Search uses name, tags and category metadata. Favorites live only in session memory.

## Add a product

Append to `products.json`:

```json
{
  "id": "party-portrait",
  "name": "Party Portrait",
  "description": "Your favorite party moment.",
  "layoutIds": ["single"],
  "previewAsset": "assets/preview-images/portrait.svg",
  "delivery": ["digital"],
  "available": true,
  "sortOrder": 11
}
```

Product preview artwork uses its configured asset. Known product concepts have distinct CSS product treatments; a new concept uses a generic portrait treatment around its supplied image. No price or physical fulfillment is implied.

## Add a layout

Append to `layouts.json`, then reference its ID from a product and compatible templates:

```json
{
  "id": "wide-single",
  "name": "Wide moment",
  "width": 1800,
  "height": 1200,
  "aspectRatio": 1.5,
  "slots": [{ "id": "p0", "assignment": "p0", "x": 0.05, "y": 0.06, "w": 0.9, "h": 0.8 }]
}
```

Coordinates are normalized to the output canvas. Dimensions are provisional digital pixels, never approved print sizes. Bounds, aspect ratio, unique slot IDs and a 24-megapixel ceiling are validated. Repeated slots point directly to a primary slot's ID through `assignment`; the primary slot's assignment equals its own ID. Required photos count distinct assignment IDs. Double strips contain eight rendered rectangles but only four assignments. A repeated slot cannot point to another repeat or a missing ID.

Asset paths are restricted to local `assets/...` SVG/PNG/JPG/WebP files with lower-case safe names. Paths and real filesystem targets must remain in a validated asset root; remote URLs, traversal, missing assets and symlink escapes are rejected. Place commercially licensed assets under userData/assets or bundled assets, with license records. Arbitrary SVG embedding/import is not an editor capability; artwork is displayed as images under a restrictive CSP.

When changing a product/layout during a session, compatible selections survive and incompatible dependents clear. There is no automatic selection of a hidden template. Future safe-area/bleed and scene contracts remain planned Phase 3 work; do not invent physical dimensions by editing this Phase 1 catalog.

## Phase 2 camera/session configuration

config/camera.json is an independently validated optional override under userData/config. It controls capture defaults, recording bitrate/clip duration, storage reserve, inactivity warning and interrupted retention. It has its own known-good fallback and does not require copying the catalog files. Recording and consent must remain false in defaults. Customer changes never write to this file. See CAMERA_ENGINE.md and SESSION_STORAGE.md.


## Phase 3 implementation update

Layouts support repeatCount and optional slot shape/radius/border. Template render metadata supplies photoArea, backgroundEditable and bounded background/decoration/foreground layers. Logical assignments determine capture count. See [template extension example](RENDERING_ENGINE.md) and [sticker configuration](DESIGN_DRAFTS.md). Composition dimensions are not approved physical print/bleed specifications.
