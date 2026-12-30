# Pitik Photo Booth

A real offline-first Electron application foundation, using the approved Theme D customer interface. **Phase 1 only**: Welcome → Product → Layout → Template → honest camera-stage boundary, plus Just Take Photos → boundary. No camera permission/capture, printing, editor, cart, export or QR is implemented.

Project location: C:/Users/edwar/source/repos/Pitik-Photobooth. Original planning files in ContentProtectionMonitor are unchanged.

## Run

Use Node 24 LTS >=24.15 and npm. In cmd.exe:

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
npm.cmd ci
npm.cmd run dev
```

The machine's nvm default is Node 24.14; use the existing Node 24.24 runtime as documented in [Development setup](docs/DEVELOPMENT_SETUP.md). No global changes are required.

Scripts: dev, typecheck, lint, test, build, test:e2e, native:smoke, package:dir, package:win. Build before E2E/native tests.

## Review

- [Phase 1 implementation and results](docs/PHASE_1_IMPLEMENTATION.md)
- [Development setup](docs/DEVELOPMENT_SETUP.md) · [Testing and manual checklist](docs/TESTING.md)
- [Design system](docs/DESIGN_SYSTEM.md) · [Catalog configuration examples](docs/CATALOG_CONFIGURATION.md) · [Asset licenses](docs/ASSET_LICENSES.md)
- [Project overview](docs/PROJECT_OVERVIEW.md) · [Architecture](docs/ARCHITECTURE.md) · [Customer workflow](docs/CUSTOMER_WORKFLOW.md)
- [Domain models](docs/DOMAIN_MODELS.md) · [Roadmap](docs/DEVELOPMENT_ROADMAP.md) · [Decision register](docs/OPEN_QUESTIONS.md)

Source uses restricted preload, sandboxed renderer, validated JSON catalog, session-only Zustand state and shared normalized preview geometry. Native SQLite/Sharp operations are limited to compatibility smoke tests. No customer media is created.

Pinned versions are in package.json/package-lock.json; registry engine/peer/license evidence is in docs/dependency-metadata.json. Runtime/build/visual evidence is documented separately; no commercial readiness or macOS verification is claimed. Phase 2 requires explicit approval.
