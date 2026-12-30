import {app} from 'electron';
import Database from 'better-sqlite3';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
export async function smoke(){const root=await fs.mkdtemp(path.join(os.tmpdir(),'pitik-native-'));try{const file=path.join(root,'smoke.sqlite');let db=new Database(file);db.exec('CREATE TABLE smoke (message TEXT)');db.prepare('INSERT INTO smoke VALUES (?)').run('Pitik');db.close();db=new Database(file);const row=db.prepare('SELECT message FROM smoke').get() as {message:string};if(row.message!=='Pitik')throw Error('SQLite read mismatch');db.close();const image=await sharp({create:{width:200,height:160,channels:4,background:'#7000e8'}}).resize(50,40).png().toBuffer();const m=await sharp(image).metadata();if(m.width!==50||m.height!==40)throw Error('Sharp dimension mismatch');await fs.writeFile(process.env.PITIK_SMOKE_OUTPUT??path.join(root,'result.json'),JSON.stringify({sqlite:'pass: create/write/read/close/reopen',sharp:'pass: 50x40 thumbnail',packaged:app.isPackaged,electron:process.versions.electron,modules:process.versions.modules}));}finally{await fs.rm(root,{recursive:true,force:true})}}
