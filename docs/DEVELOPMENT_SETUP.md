# Development setup

> Phase 3 current status: version 0.3.0 implements fixed product shot counts, actual photo assignment, independent session drafts, the Fabric creative editor and shared preview. Earlier roadmap/Phase 1–2 prose below is historical where it conflicts. See [Phase 3 implementation](PHASE_3_IMPLEMENTATION.md) for verification and remaining manual acceptance. Phase 4 has not started.

Project: `C:\Users\edwar\source\repos\Pitik-Photobooth`. Use this directory, not ContentProtectionMonitor. Its original seven planning documents were copied, never moved or edited in the original directory.

## Requirements and commands

Use Node 24 LTS **24.15 or newer** (below 25 for this validated development baseline), npm, and Windows x64. The tested runtime is the existing Codex Node 24.24.0. Do not reinstall Node solely because the default terminal selects a different installed version.

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
node --version
npm.cmd ci
npm.cmd run dev
```

PowerShell initialization fails in the supplied execution environment with `ModuleIntrinsics`/module-path initialization errors. `cmd.exe` with shell login disabled works; no execution policy or machine configuration was changed. The regular restricted tool environment initially failed to start its helper. The authorized process environment exposes the existing nvm installation at `C:\nvm4w\nodejs`; its default Node is 24.14.0, npm/npx 11.19.1. This corrects the earlier observation that npm was unavailable: it is available in the working environment, not missing from the machine. Git is 2.50.1.windows.1.

`npm.cmd` prefers its adjacent nvm Node, so changing PATH alone does not change npm's own runtime. When the nvm default is too old, use the already-installed 24.24 runtime explicitly, with a process-local PATH for child scripts:

```bat
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js ci
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

No permanent PATH, global tooling or PowerShell policy changes were made. The latest jsdom requires Node >=24.15 on the 24 line; do not ignore its engine constraint. TypeScript is pinned to 6.0.3 because the selected typescript-eslint supports `<6.1`, rather than installing the registry's newest incompatible TypeScript.

## Useful scripts

| Command | Effect |
| --- | --- |
| `npm run dev` | Builds main/preload, starts loopback Vite and the real Electron shell; renderer hot reload |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run lint` | ESLint for source and tests |
| `npm test` | Unit, configuration and component tests |
| `npm run build` | Offline renderer assets plus bundled main/preload |
| `npm run test:e2e` | Launch development Electron/Vite with an explicit synthetic camera; exercise capture/video/gallery/storage without physical webcam |
| `npm run native:smoke` | Built Electron SQLite/Sharp smoke test with temporary data |
| `npm run package:dir` | Build Windows x64 unpacked package |
| `npm run package:win` | Build Windows x64 unsigned NSIS installer |

Run `npm run build` before E2E/native smoke. Main/preload changes require restarting `dev`. Keep package operations sequential with builds: Vite replaces hashed output files. One `package-lock.json` is the dependency source of truth. The project now has an existing Git repository. No commits were created by this Phase 2 implementation.

## Native modules

better-sqlite3 13.2.0 ships Node-API prebuilds including Windows x64/arm64 and Darwin arm64/x64. The initial generic Electron rebuild tried node-gyp and failed because no usable Visual Studio C++ toolchain was detected. Its packaged Node-API binary loads without that rebuild. `npmRebuild:false` is intentional for this verified dependency set. The project postinstall loads the SQLite binary and Sharp under Node; the separate Electron and packaged smoke tests remain required. A future ABI-specific addon would require revisiting this setting.

Electron's install hook downloads its runtime. If installation was interrupted before this completed, run `node node_modules\electron\install.js`, then rerun the checks. Do not disable the sandbox to fix native dependencies; they run only in main's non-UI smoke path.

macOS and Apple Silicon runtime/packaging remain unverified. Do not infer macOS support from the presence of Darwin binary files. See [Testing](TESTING.md) and the implementation report for actual results.


## Phase 3 implementation update

Current release artifacts are release/phase3, version 0.3.0. The ordinary launcher still uses port 5173; isolated integration tests use 5187 to avoid a running user server. Fabric browser code is vendored with provenance; npm ci adds no node-canvas. Font packages contain local WOFF/OFL assets. See [README commands](../README.md).
