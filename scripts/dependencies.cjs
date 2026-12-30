const fs = require('node:fs/promises');
const names = ['electron','react','react-dom','typescript','vite','@vitejs/plugin-react','tailwindcss','@tailwindcss/vite','zustand','zod','electron-builder','better-sqlite3','sharp','lucide-react','vitest','@testing-library/react','@testing-library/jest-dom','jsdom','eslint','@eslint/js','typescript-eslint','eslint-plugin-react-hooks','@types/react','@types/react-dom','@types/node','@types/better-sqlite3','esbuild','playwright','@fontsource-variable/inter'];
(async () => {
 const results = await Promise.all(names.map(async name => {
   const r = await fetch('https://registry.npmjs.org/'+name+'/latest', {signal:AbortSignal.timeout(30000)});
   if(!r.ok) throw Error(name+': '+r.status);
   const p=await r.json();
   return {name,version:p.version,engines:p.engines,peers:p.peerDependencies,license:p.license,os:p.os,cpu:p.cpu};
 }));
 await fs.writeFile('docs/dependency-metadata.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
