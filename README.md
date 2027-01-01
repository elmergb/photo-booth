# Pitik Photo Booth — 0.5.0

Offline Electron photo booth with Theme D styling. Phase 5 adds real QR codes, a private-network mobile gallery, original/design/video downloads and streaming ZIP downloads. Selected temporary delivery snapshots keep their remaining lifetime after a new customer starts. Existing capture, creative editing, cart and permanent local saving remain available. Cloud, printing and payments are excluded.

Project: `C:\Users\edwar\source\repos\Pitik-Photobooth`. Original ContentProtectionMonitor files and the Phase 1 release remain unchanged.

## Launch

Run `release\phase5\win-unpacked\Pitik.exe`. This review prioritizes the unpacked application; no new installer was generated. Phase 1–4 releases remain available.

Development requires Node 24 LTS >=24.15. In this machine's cmd.exe, use the existing corrected runtime without global changes:

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

In a terminal already using an appropriate Node version, `npm ci` and `npm run dev` work normally. See [Development setup](docs/DEVELOPMENT_SETUP.md) for the existing nvm/PowerShell diagnosis.

## Customer paths

Choose a Product → product/layout/template → camera → gallery → Build My Design → assign → customize → preview → Add to cart → Save digital copies. Just Take Photos can save originals/videos directly or create products using existing photos. My Designs and Cart remain distinct; originals can be reused independently. Product-first shots stay fixed to logical layout assignments.

Choose a permanent destination through the native folder picker. Saved copies survive End Session. Unsaved private media, drafts and cart items follow the existing session cleanup policy. Original PNGs retain their natural camera orientation; optional JPEG presentation copies and design exports respect mirror choices.

## Verification and documentation

- [Phase 5 connection instructions, privacy and owner checklist](docs/PHASE_5_IMPLEMENTATION.md)
- [Phase 4 behavior, limits and owner checklist](docs/PHASE_4_IMPLEMENTATION.md)
- Historical [Phase 3 implementation/results](docs/PHASE_3_IMPLEMENTATION.md) and [owner acceptance checklist](docs/PHASE_3_MANUAL_TESTING.md)
- [Photo assignment](docs/PHOTO_ASSIGNMENT.md), [creative editor](docs/CREATIVE_EDITOR.md), [rendering/template authoring](docs/RENDERING_ENGINE.md), [drafts/sticker additions](docs/DESIGN_DRAFTS.md)
- Historical [Phase 2 results](docs/PHASE_2_IMPLEMENTATION.md) and [manual webcam acceptance](docs/PHASE_2_MANUAL_TESTING.md)
- [Capture engine](docs/CAMERA_ENGINE.md), [video recording](docs/VIDEO_RECORDING.md), [session storage/privacy](docs/SESSION_STORAGE.md)
- [Architecture](docs/ARCHITECTURE.md), [domain models](docs/DOMAIN_MODELS.md), [customer workflow](docs/CUSTOMER_WORKFLOW.md), [roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Design system](docs/DESIGN_SYSTEM.md), [catalog configuration](docs/CATALOG_CONFIGURATION.md), [asset licenses](docs/ASSET_LICENSES.md), [decisions](docs/OPEN_QUESTIONS.md)
- [Phase 1 report](docs/PHASE_1_IMPLEMENTATION.md) and [general testing](docs/TESTING.md)

Commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run test:e2e:phase3`, `npm run test:e2e:phase4`, `npm run test:e2e:phase5`, `npm run test:packaged:phase5`, `npm run native:smoke`, `npm run package:win`, `npm run test:docs`. Build before Electron integration checks. Automation uses clearly labeled synthetic fixtures and never silently activates a physical camera. Physical camera/audio, macOS/M5, installer and prolonged-event acceptance remain manual. No commercial readiness is claimed. Physical phone scanning, Wi-Fi/hotspot connectivity and downloaded-media acceptance require owner testing. Plain local HTTP is unencrypted: use only a controlled private network. Phase 6 has not started.
