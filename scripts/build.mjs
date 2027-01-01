import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {build as viteBuild} from 'vite';
await viteBuild();
await build({entryPoints:['src/main/index.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/main.cjs',external:['electron','better-sqlite3','sharp']});
await build({entryPoints:['src/preload/index.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/preload.cjs',external:['electron']});
await build({entryPoints:['src/main/media/worker.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/media-worker.cjs',external:['better-sqlite3','sharp']});

await fs.mkdir('dist/mobile/fonts',{recursive:true});for(const file of ['index.html','app.js','app.css','video.svg'])await fs.copyFile('mobile/'+file,'dist/mobile/'+file);await fs.copyFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','dist/mobile/fonts/inter.woff2');
