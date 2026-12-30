import {app,BrowserWindow,dialog,ipcMain,protocol,net,session,powerMonitor,systemPreferences} from 'electron';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync,realpathSync} from 'node:fs';
import {z} from 'zod';
import {loadCatalog} from './configuration/load';
import {loadCameraConfig} from './configuration/camera';
import {MediaClient} from './media/client';
import {mediaRequestSchema,uuid} from '../shared/camera';
export async function startPhase2(){
 const dev=!app.isPackaged&&process.env.PITIK_DEV_URL==='http://127.0.0.1:5173';
 const root=app.isPackaged?process.resourcesPath:app.getAppPath();
 const user=app.getPath('userData');const catalog=await loadCatalog(root,user);const camera=await loadCameraConfig(root,user);
 const bootstrap={...catalog,camera:camera.config,version:app.getVersion(),warning:[catalog.warning,camera.warning].filter(Boolean).join(' ')||undefined};
 const media=new MediaClient(path.join(user,'sessions'),camera.config,dev);
 const renderer=path.join(app.getAppPath(),'dist/renderer');
 protocol.handle('pitik',async req=>{try{const u=new URL(req.url);
  if(u.hostname==='media'){const [,sessionId,id]=u.pathname.split('/');uuid.parse(sessionId);uuid.parse(id);const asset=await media.asset(sessionId!,id!);const response=await net.fetch(pathToFileURL(asset.file).toString(),{headers:req.headers});const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');headers.set('Content-Type',asset.mime);return new Response(response.body,{status:response.status,headers});}
  if(u.hostname!=='app')return new Response('',{status:403});const rel=decodeURIComponent(u.pathname);let file:string;
  if(rel.startsWith('/assets/')){const sub=rel.slice(1);const custom=path.join(user,sub);const bundled=path.join(root,sub);file=existsSync(custom)?custom:existsSync(bundled)?bundled:path.join(renderer,rel);}else file=path.join(renderer,rel==='/'?'index.html':rel);
  const real=realpathSync(file);const allowed=[renderer,path.join(root,'assets'),path.join(user,'assets')].some(p=>{try{return real.startsWith(realpathSync(p)+path.sep)}catch{return false}});if(!allowed)return new Response('',{status:403});return net.fetch(pathToFileURL(real).toString());
 }catch{return new Response('',{status:404})}});
 const url=dev?'http://127.0.0.1:5173':'pitik://app/';
 let win:BrowserWindow;let closing=false;let closeTimer:ReturnType<typeof setTimeout>|undefined;
 const trusted=(wc:Electron.WebContents|null,frameUrl?:string)=>!!win&&!win.isDestroyed()&&wc===win.webContents&&(!frameUrl||new URL(frameUrl).href===new URL(url).href);
 session.defaultSession.setPermissionRequestHandler((wc,permission,cb,details)=>{const types='mediaTypes'in details?details.mediaTypes:undefined;cb(trusted(wc,details.requestingUrl)&&permission==='media'&&media.cameraEnabled&&!!types?.length&&types.every((t:string)=>t==='video'))});
 session.defaultSession.setPermissionCheckHandler((wc,permission,origin,details)=>trusted(wc,details.requestingUrl)&&permission==='media'&&media.cameraEnabled&&details.mediaType==='video'&&(origin===new URL(url).origin||origin==='pitik://app'));
 const check=(e:Electron.IpcMainInvokeEvent|Electron.IpcMainEvent)=>{if(!trusted(e.sender,e.senderFrame?.url)||e.senderFrame!==win.webContents.mainFrame)throw Error('Unauthorized request');};
 ipcMain.handle('pitik:bootstrap',e=>{check(e);return bootstrap});
 ipcMain.handle('pitik:fullscreen',(e,v:unknown)=>{check(e);win.setFullScreen(z.boolean().parse(v))});
 ipcMain.handle('pitik:media',async(e,raw:unknown)=>{check(e);const r=mediaRequestSchema.parse(raw);if(r.op==='end'&&!media.activeId)return {};return media.request(r)});
 ipcMain.handle('pitik:camera-access',async(e,raw:unknown)=>{check(e);const r=z.object({sessionId:uuid,enabled:z.boolean()}).strict().parse(raw);if(media.activeId!==r.sessionId)throw Error('Inactive session');if(r.enabled&&process.platform==='darwin'){const granted=await systemPreferences.askForMediaAccess('camera');if(!granted)throw Error('Camera access denied. Enable Pitik in System Settings → Privacy & Security → Camera.');}media.cameraEnabled=r.enabled;});
 ipcMain.on('pitik:close-ready',e=>{check(e);if(closing){if(closeTimer)clearTimeout(closeTimer);void media.close().finally(()=>win.destroy())}});
 const interrupt=(reason:string)=>{if(win&&!win.isDestroyed())win.webContents.send('pitik:interrupt',reason)};
 function create(){const w=new BrowserWindow({width:1440,height:940,minWidth:900,minHeight:640,title:'Pitik · 0.2.0',backgroundColor:'#FFFCF8',icon:path.join(root,'assets/branding/pitik.ico'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});
  w.on('enter-full-screen',()=>w.webContents.send('pitik:fullscreen-state',true));w.on('leave-full-screen',()=>w.webContents.send('pitik:fullscreen-state',false));
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());w.webContents.on('will-attach-webview',e=>e.preventDefault());
  w.webContents.on('render-process-gone',()=>{void media.interrupt();dialog.showErrorBox('Pitik was interrupted','Your previous session is sealed. Restart Pitik to begin a new private session. Temporary media is retained privately for controlled recovery.');});
  w.on('close',e=>{if(!media.activeId)return;e.preventDefault();if(closing)return;void dialog.showMessageBox(w,{type:'warning',title:'End this session?',message:'Temporary photos and videos have not been exported.',detail:'Export arrives in Phase 4. End this session and remove its temporary media?',buttons:['Keep session','End session'],defaultId:0,cancelId:0}).then(result=>{if(result.response!==1)return;closing=true;interrupt('close');closeTimer=setTimeout(()=>{void media.close().finally(()=>w.destroy())},12000);});});
  void w.loadURL(url).then(()=>console.log('Pitik 0.2.0 loaded')).catch(e=>dialog.showErrorBox('Pitik could not start',String(e)));return w;
 }
 win=create();powerMonitor.on('suspend',()=>interrupt('suspend'));powerMonitor.on('lock-screen',()=>interrupt('locked'));app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)win=create()});
 app.on('before-quit',()=>{media.cameraEnabled=false});app.on('window-all-closed',()=>{void media.close().finally(()=>{if(process.platform!=='darwin')app.quit()})});
}
