# Theme D design system

> Phase 4 current status: version 0.4.0 adds cart selection, original-source PNG/JPEG rendering, permanent local saving and camera/customer controls. Older phase notes below remain historical where they conflict. See [Phase 4 implementation](PHASE_4_IMPLEMENTATION.md) for current behavior, safety limits and owner checks. Phase 5 has not started.

Authority: `src/renderer/styles/theme.css`. Warm ivory `#FFFCF8`, violet `#7000E8`, hover `#5D00C7`, lavender `#EEDFFF`, pink `#FFDCEB`, ink `#111111`, muted `#626262`, border `#D5CFD8`. Solid fills and restrained preview shadows follow the references. Corners range from 16px controls to 60px welcome panels; core panel radius is 28px. Interaction duration is 140ms, disabled by reduced-motion preference. Spacing follows 4/8/12/16/24/32/48px with compact-height overrides.

Inter Variable normal and true italic weights are bundled through Fontsource (OFL-1.1). Heavy italic headings/buttons establish the identity; settings/body labels stay upright. No remote font request is needed. Display sizes scale by viewport, with explicit 768px-height adjustments. Lucide supplies consistent licensed outline icons. Product compositions and the portrait illustration are original SVG/CSS artwork, not photos extracted from the supplied mockups.

Reusable Logo, Action, Selected, Favorite, PreviewPanel, Preview and ProductArt components live under `src/renderer/components`. The header and native confirmation dialog are in the app shell. Shared style classes cover icon/secondary buttons, progress, search, categories, selection cards, loading, errors and empty results. Controls have at least 44–48px practical targets; primary actions are larger. Selection uses a violet outline plus check mark; favorites use both pressed state and fill. Visible focus rings and native dialog focus containment support keyboard input. Headings receive focus when navigating stages.

Desktop screens use gallery + preview with independently scrolling galleries. At 1366×768, headings and gaps shrink before adding scrolling. At 980×700, constrained grid columns prevent intrinsic-width overflow. Below 800px, panels stack. Electron's current minimum window is 900×640. Fullscreen is exposed in the header; reduced motion is respected. High-DPI physical display behavior is a separate verification item.

Original preview artwork is labeled as an illustration in the selection flow. All six template treatments reuse normalized slot geometry; preview photos are illustrative, not live or simulated camera output. Calendar dates use actual month/year calculations. The retro-computer treatment is an original Pitik Studio composition, without third-party application branding/assets.

For delivered screenshots and outstanding manual accessibility checks, see [Testing](TESTING.md).

## Phase 2 camera and gallery

Additional customer-facing camera/gallery layout rules live in src/renderer/styles/camera.css. Standard preview and immersive mode share the same video element/controller. Settings/options and photo grids scroll independently; capture controls remain reachable. Gallery previews show actual saved media with per-photo presentation mirroring. Synthetic screenshots are stored separately under screenshots/phase2.


## Phase 3 implementation update

Assignment/editor/preview/My Designs retain Theme D tokens. A lavender stage, view zoom, independently scrolling tools and seven progressively disclosed tools fit laptop screens. See [screenshots and observations](PHASE_3_IMPLEMENTATION.md) and [controls](CREATIVE_EDITOR.md).


## Phase 4 update

Camera shots and quantities use equal-sided grid steppers with centered tabular numerals. Rounds use direct segmented buttons, countdown uses presets/slider, and mirror/video controls use switches. Theme D cart/save screens use a focused summary and actual progress; owner acceptance replaces exhaustive screenshot sweeps. See [the concise Phase 4 guide](PHASE_4_IMPLEMENTATION.md).
