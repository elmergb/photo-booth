import path from 'node:path';
process.env.PITIK_PACKAGED_EXE=path.resolve('release/phase2/win-unpacked/Pitik.exe');
await import('./phase2-e2e.mjs');
