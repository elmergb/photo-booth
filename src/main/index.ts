import {app,BrowserWindow,dialog,ipcMain,protocol,net,session} from 'electron';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync,realpathSync} from 'node:fs';
import {z} from 'zod';
import {loadCatalog} from './configuration/load';
protocol.registerSchemesAsPrivileged([{scheme:'pitik',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setName('Pitik');
async function start(){
 if(process.argv.includes('--native-smoke')){const {smoke}=await import('./native-smoke');await smoke();app.quit();return;}
 const root=app.isPackaged?process.resourcesPath:app.getAppPath();
 const bootstrap=await loadCatalog(root,app.getPath('userData'));
 const renderer=path.join(app.getAppPath(),'dist/renderer');
 protocol.handle('pitik',async req=>{try{const u=new URL(req.url);if(u.hostname!=='app')return new Response('',{status:403});const rel=decodeURIComponent(u.pathname);let file:string;if(rel.startsWith('/assets/')){const sub=rel.slice(1);const custom=path.join(app.getPath('userData'),sub);const bundled=path.join(root,sub);file=existsSync(custom)?custom:existsSync(bundled)?bundled:path.join(renderer,rel);}else file=path.join(renderer,rel==='/'?'index.html':rel);
 const real=realpathSync(file);const allowed=[renderer,path.join(root,'assets'),path.join(app.getPath('userData'),'assets')].some(p=>{try{return real.startsWith(realpathSync(p)+path.sep)}catch{return false}});if(!allowed)return new Response('',{status:403});return net.fetch(pathToFileURL(real).toString());}catch{return new Response('',{status:404})}});
 session.defaultSession.setPermissionRequestHandler((_wc,_permission,cb)=>cb(false));session.defaultSession.setPermissionCheckHandler(()=>false);
 const dev=!app.isPackaged&&process.env.PITIK_DEV_URL==='http://127.0.0.1:5173';const url=dev?'http://127.0.0.1:5173':'pitik://app/';
 function create(){const win=new BrowserWindow({width:1440,height:940,minWidth:900,minHeight:640,title:'Pitik',backgroundColor:'#FFFCF8',icon:path.join(root,'assets/branding/pitik.ico'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.on('will-attach-webview',e=>e.preventDefault());win.webContents.on('render-process-gone',()=>dialog.showErrorBox('Pitik closed unexpectedly','Please restart Pitik. No customer photos are stored in Phase 1.'));
 void win.loadURL(url).then(()=>console.log('Pitik customer window loaded: '+(dev?'development':'packaged/local'))).catch(e=>dialog.showErrorBox('Pitik could not start',String(e)));return win;}
 let win=create();const check=(e:Electron.IpcMainInvokeEvent)=>{if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame||new URL(e.senderFrame.url).href!==new URL(url).href)throw Error('Unauthorized request');};
 ipcMain.handle('pitik:bootstrap',e=>{check(e);return bootstrap});ipcMain.handle('pitik:fullscreen',(e,v:unknown)=>{check(e);win.setFullScreen(z.boolean().parse(v));});
 app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)win=create()});
}
app.whenReady().then(start).catch(e=>{dialog.showErrorBox('Pitik startup error',e instanceof Error?e.message:String(e));app.quit()});app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
