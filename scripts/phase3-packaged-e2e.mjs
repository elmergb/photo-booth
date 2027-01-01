import path from 'node:path';
process.env.PITIK_PACKAGED_EXE=path.resolve('release/phase3/win-unpacked/Pitik.exe');
process.env.PITIK_DPI='2';
await import('./phase3-e2e.mjs');
