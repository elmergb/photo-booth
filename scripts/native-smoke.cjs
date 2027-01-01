const {spawnSync}=require('node:child_process');const path=require('node:path');
const env={...process.env,PITIK_SMOKE_OUTPUT:path.resolve('docs/phase4-native-development-result.json')};delete env.ELECTRON_RUN_AS_NODE;
const r=spawnSync(require('electron'),['.','--native-smoke'],{env,stdio:'inherit'});process.exit(r.status??1);
