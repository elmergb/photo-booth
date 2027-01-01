import fs from 'node:fs/promises';
import {createServer} from 'vite';
import {build} from 'esbuild';
import {spawn} from 'node:child_process';
import electron from 'electron';
await build({entryPoints:['src/main/index.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/main.cjs',external:['electron','better-sqlite3','sharp']});
await build({entryPoints:['src/preload/index.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/preload.cjs',external:['electron']});
await build({entryPoints:['src/main/media/worker.ts'],bundle:true,platform:'node',format:'cjs',outfile:'dist/media-worker.cjs',external:['better-sqlite3','sharp']});
await fs.mkdir('dist/mobile/fonts',{recursive:true});for(const file of ['index.html','app.js','app.css','video.svg'])await fs.copyFile('mobile/'+file,'dist/mobile/'+file);await fs.copyFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','dist/mobile/fonts/inter.woff2');
const server=await createServer();await server.listen();
const env={...process.env,PITIK_DEV_URL:'http://127.0.0.1:5173'};delete env.ELECTRON_RUN_AS_NODE;
if(process.argv.includes('--smoke')){const {_electron}=await import('playwright');const app=await _electron.launch({args:['.'],env,timeout:30000});try{const page=await app.firstWindow();await page.getByRole('heading',{name:/Ready, set/}).waitFor({timeout:15000});console.log('PASS: Vite development server, preload and Electron Welcome startup');}finally{await app.close();await server.close()}}
else{const child=spawn(electron,['.'],{stdio:'inherit',env});child.on('exit',async code=>{await server.close();process.exit(code??0)});process.on('SIGINT',()=>child.kill());}
