// better-sqlite3 13 ships Node-API prebuilds. Do not force node-gyp/ABI rebuilds.
const Database=require('better-sqlite3');const db=new Database(':memory:');console.log('Node-API SQLite:',db.prepare('select 1 as ok').get());db.close();require('sharp');console.log('Sharp loaded. Electron-specific smoke remains a separate required check.');
