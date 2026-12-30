# Testing

> Phase 2 superseding status: Phase 1 approved; camera setup, automatic capture, optional silent video, private session storage and gallery are implemented. The earlier Phase 1/future-roadmap prose below is historical where it conflicts. See [Phase 2 implementation](PHASE_2_IMPLEMENTATION.md) for current behavior, verified results and pending physical/macOS acceptance. Phase 3 is not authorized.

Run from the dedicated PITIK directory with the Node version described in [Development setup](DEVELOPMENT_SETUP.md).

```bat
npm run typecheck
npm run lint
npm test
npm run build
npm run native:smoke
npm run test:e2e
npm run package:win
node scripts\package-smoke.cjs
```

The original Phase 1 suite has **18 tests in four files**; the current Phase 2 suite has **67 tests in ten files**, covering catalog validation/fallback, navigation/filter regression, capture settings and timing, pause/resume/cancel, media persistence/recovery/isolation, recording lifecycle/failures, timing-stall protection and inactivity/privacy. Test fixtures do not register tests through imports. See PHASE_2_MANUAL_TESTING.md for current camera/gallery acceptance.

Native smoke creates a temporary SQLite database, writes/reads, closes/reopens, and produces/verifies a 50×40 Sharp PNG thumbnail. It removes only its newly created temporary directory. Development and packaged evidence are separate JSON reports. Native operations are not exposed to the customer renderer.

Electron workflow automation captures five stages at 1366×768, 1440×900, 1920×1080 and 980×700 and rejects document overflow at those dimensions. It exercises product-first and photo-first branches, search/reset and validates sandbox/contextIsolation/nodeIntegration preferences. Reports and screenshots are under this docs directory. Automation uses a temporary Electron user-data directory and does not touch customer configuration.

## Historical Phase 1 review checklist

Use PHASE_2_MANUAL_TESTING.md for current camera/gallery acceptance. Boundary-only statements below describe the earlier Phase 1 test scope.

1. Start `npm run dev`; confirm no camera permission prompt appears and both Welcome choices have equal emphasis.
2. Choose a Product; select each product and inspect its updated preview/digital-only notice. No price or printing action should appear.
3. Select Photo Strip and a layout; back/change products to confirm compatible selections survive and incompatible selections clear. Double Photo Strip must show four photo assignments repeated twice.
4. Open the template gallery. Search by style/category metadata, combine categories and search, favorite a template, and use Favorites. Search for nonsense, then Reset filters.
5. Select each of the six styles and inspect geometry/proportions. Scroll the gallery while keeping the main action reachable. Calendar dates must match the current month/year.
6. Use This Design to reach the honest Phase 2 boundary. Back returns to selections. Start New Session opens a native confirmation dialog; cancel keeps state, confirm clears selections/favorites.
7. From Welcome choose Just Take Photos: reach the boundary immediately, with no product/layout requirement or live-looking camera stream.
8. Navigate by Tab/Shift+Tab/Enter/Space. Check focus visibility and dialog focus containment/Escape. Toggle fullscreen in the header and return. Inspect OS display scaling/high DPI on real hardware.
9. Repeat all screens at the three supported laptop sizes and resized minimum window. No page overflow or clipped main actions; galleries may scroll independently.
10. Start the built unpacked Windows executable with networking disabled. Confirm fonts, previews, configuration and both branches work. Run the packaged native smoke separately.
11. On a disposable config copy in userData/config, test an invalid reference and then malformed JSON; verify readable fallback warning. Do not edit installed resources.

No real camera, recording, editor, cart, export or QR scenario is claimed tested in Phase 1. Physical high-DPI monitor behavior, full assistive-technology audit, installer install/uninstall and macOS tests require separate evidence. See [Phase 1 implementation](PHASE_1_IMPLEMENTATION.md) for the final pass/unverified record.
