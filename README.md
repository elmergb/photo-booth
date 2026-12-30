# Pitik Photo Booth — 0.2.0

Offline-first Electron photo booth for Windows, with the approved Theme D customer interface. **Phase 2** adds camera setup, one-Play automatic capture, pause/resume/cancel, optional consented silent continuous/per-shot video, private SQLite/media storage and session gallery. Phase 1 catalog/search/templates/favorites remain available. Editor, assignment, cart, export, printing and QR are deferred.

Project: `C:\Users\edwar\source\repos\Pitik-Photobooth`. Original ContentProtectionMonitor files and the Phase 1 release remain unchanged.

## Launch

Run `release\phase2\win-unpacked\Pitik.exe`, or use the unsigned `release\phase2\Pitik Setup 0.2.0.exe` installer. Installer installation/uninstallation has not been tested. Phase 1 rollback artifacts remain directly under `release`.

Development requires Node 24 LTS >=24.15. In this machine's cmd.exe, use the existing corrected runtime without global changes:

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

In a terminal already using an appropriate Node version, `npm ci` and `npm run dev` work normally. See [Development setup](docs/DEVELOPMENT_SETUP.md) for the existing nvm/PowerShell diagnosis.

## Customer paths

Choose a Product → Product → Layout → Template → Camera → Play → Gallery, or Just Take Photos → Camera → Play → Gallery. Capture settings default to five seconds, four shots and two rounds, with three seconds between rounds. Preview mirroring and saved presentation are independent from immutable natural originals. Video requires explicit consent and requests no microphone.

Gallery allows photo/lightbox navigation, video playback and additional capture runs. End Session warns about unexported temporary media and deletes/seals the private session. **There is no digital export yet. Do not end a session expecting its photos to have been delivered.**

## Verification and documentation

- [Phase 2 implementation/results](docs/PHASE_2_IMPLEMENTATION.md) and [manual webcam acceptance](docs/PHASE_2_MANUAL_TESTING.md)
- [Capture engine](docs/CAMERA_ENGINE.md), [video recording](docs/VIDEO_RECORDING.md), [session storage/privacy](docs/SESSION_STORAGE.md)
- [Architecture](docs/ARCHITECTURE.md), [domain models](docs/DOMAIN_MODELS.md), [customer workflow](docs/CUSTOMER_WORKFLOW.md), [roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Design system](docs/DESIGN_SYSTEM.md), [catalog configuration](docs/CATALOG_CONFIGURATION.md), [asset licenses](docs/ASSET_LICENSES.md), [decisions](docs/OPEN_QUESTIONS.md)
- [Phase 1 report](docs/PHASE_1_IMPLEMENTATION.md) and [general testing](docs/TESTING.md)

Commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run native:smoke`, `npm run package:win`, `npm run test:docs`. Build before media/Electron integration checks. E2E uses a clearly labeled development synthetic camera and real Chromium recording; it never silently activates a physical webcam. Physical Windows/USB/macOS/M5 camera and audible sound acceptance remain manual. No commercial readiness is claimed. Phase 3 requires explicit approval.
