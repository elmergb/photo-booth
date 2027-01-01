import type {DeliverySnapshot} from '../../shared/delivery';
import type {ExportSelection} from '../../shared/commerce';
import {BrowserWindow,dialog,ipcMain,shell} from 'electron';
import {randomUUID} from 'node:crypto';
import type {MediaClient} from '../media/client';
import type {DesignResources} from '../../shared/design/resources';
import {exportActionSchema,renderReplySchema,type ExportPlan,type ExportProgress,type ExportReply,type ExportItem,type RenderTask} from '../../shared/commerce';
import {exportError} from './files';
export class ExportCoordinator {
 busy=false;private waiters=new Set<()=>void>();private window:BrowserWindow|undefined;private task:RenderTask|undefined;private resolve:((bytes:Uint8Array)=>void)|undefined;private reject:((e:Error)=>void)|undefined;
 constructor(private media:MediaClient,private resources:DesignResources,private url:string,private preload:string,private getWindow:()=>BrowserWindow){
  const check=(e:Electron.IpcMainInvokeEvent)=>{if(!this.window||e.sender!==this.window.webContents||e.senderFrame!==this.window.webContents.mainFrame)throw Error('Unauthorized rendering request')};
  ipcMain.handle('pitik:render-task',e=>{check(e);if(!this.task)throw Error('No rendering task');return this.task});
  ipcMain.handle('pitik:render-done',(e,raw:unknown)=>{check(e);const r=renderReplySchema.parse(raw);if(r.token!==this.task?.token)throw Error('Expired rendering task');if(r.error||!r.bytes?.length)this.reject?.(Error('The design could not be prepared. Return to the editor and try again.'));else this.resolve?.(r.bytes)});
 }
 settle(){return this.busy?new Promise<void>(resolve=>this.waiters.add(resolve)):Promise.resolve()}
 private progress(value:ExportProgress){const w=this.getWindow();try{if(!w.isDestroyed()&&!w.webContents.isDestroyed())w.webContents.send('pitik:export-progress',value)}catch{/* A renderer interruption must not cancel permanent file writes. */}}
 private async render(plan:ExportPlan,item:ExportItem){
  const token=randomUUID();const renderUrl=new URL(this.url);renderUrl.searchParams.set('render','1');
  this.task={token,draft:item.document!,photos:plan.photos,resources:this.resources,width:item.width!,height:item.height!};
  const w=new BrowserWindow({show:false,width:64,height:64,webPreferences:{preload:this.preload,contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,backgroundThrottling:false}});this.window=w;
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{return await new Promise<Uint8Array>((resolve,reject)=>{this.resolve=resolve;this.reject=reject;timer=setTimeout(()=>reject(Error('This design took too long to prepare. Try again.')),120000);w.webContents.once('render-process-gone',()=>reject(Error('The design renderer stopped. Try again.')));w.once('closed',()=>reject(Error('The design renderer closed. Try again.')));void w.loadURL(renderUrl.href).catch(()=>reject(Error('The design renderer could not start. Try again.')))})}
  finally{if(timer)clearTimeout(timer);this.task=undefined;this.resolve=undefined;this.reject=undefined;this.window=undefined;if(!w.isDestroyed())w.destroy()}
 }
 private async process(plan:ExportPlan){let completed=plan.items.filter(i=>i.status==='saved').length;for(const item of plan.items){if(item.status==='saved')continue;this.progress({busy:true,completed,total:plan.items.length,label:item.kind==='design'?'Preparing your designs':item.kind==='video'?'Preparing videos':'Preparing photos'});let bytes:Uint8Array|undefined,error:string|undefined;if(item.kind==='design')try{bytes=await this.render(plan,item)}catch(e){error=exportError(e)}await this.media.exportOperation({op:'exportStep',sessionId:plan.sessionId,jobId:plan.id,itemId:item.id,...(bytes?{bytes:new Uint8Array(bytes)}:{}),...(error?{error}:{})});completed++;this.progress({busy:true,completed,total:plan.items.length,label:'Preparing your memories'})}}
 async prepareDelivery(sessionId:string,snapshotId:string,selection:ExportSelection,sourceKey:string){if(this.busy)throw Error('Please wait for saving to finish');this.busy=true;let plan:ExportPlan|undefined;try{plan=await this.media.snapshotOperation<ExportPlan>({op:'snapshotPrepare',sessionId,snapshotId,selection});await this.process(plan);await this.media.exportOperation({op:'exportFinish',sessionId,jobId:plan.id});return await this.media.snapshotOperation<DeliverySnapshot>({op:'snapshotManifest',sessionId,snapshotId,jobId:plan.id,sourceKey})}catch(e){if(plan)await this.media.exportOperation({op:'exportFinish',sessionId,jobId:plan.id}).catch(()=>{});throw Error(exportError(e),{cause:e})}finally{this.busy=false;this.progress({busy:false,completed:0,total:0,label:''});for(const resolve of this.waiters)resolve();this.waiters.clear()}}
 async action(raw:unknown):Promise<ExportReply>{const r=exportActionSchema.parse(raw);if(r.sessionId!==this.media.activeId)throw Error('This session is no longer active');
  if(r.op==='open'){const folder=await this.media.exportOperation<string>({op:'exportFolder',sessionId:r.sessionId,jobId:r.jobId});const error=await shell.openPath(folder);if(error)throw Error('The folder could not be opened. Check that the drive is connected.');return {}}
  if(this.busy)throw Error('Your memories are already being saved');this.busy=true;let plan:ExportPlan|undefined;
  try{this.progress({busy:true,completed:0,total:0,label:'Choose where to save'});
   if(r.op==='start'){const selected=await dialog.showOpenDialog(this.getWindow(),{title:'Choose where to save your memories',properties:['openDirectory','createDirectory']});if(selected.canceled||!selected.filePaths[0])return {cancelled:true};plan=await this.media.exportOperation<ExportPlan>({op:'exportPrepare',sessionId:r.sessionId,destination:selected.filePaths[0],selection:r.selection})}
   else plan=await this.media.exportOperation<ExportPlan>({op:'exportPlan',sessionId:r.sessionId,jobId:r.jobId});
   let completed=plan.items.filter(i=>i.status==='saved').length;
   for(const item of plan.items){if(item.status==='saved')continue;this.progress({busy:true,completed,total:plan.items.length,label:item.kind==='design'?'Preparing your designs':item.kind==='video'?'Saving videos':'Saving photos'});let bytes:Uint8Array|undefined,error:string|undefined;if(item.kind==='design')try{bytes=await this.render(plan,item)}catch(e){error=exportError(e)}await this.media.exportOperation({op:'exportStep',sessionId:r.sessionId,jobId:plan.id,itemId:item.id,...(bytes?{bytes:new Uint8Array(bytes)}:{}),...(error?{error}:{})});completed++;this.progress({busy:true,completed,total:plan.items.length,label:'Saving your memories'})}
   return {result:await this.media.exportOperation({op:'exportFinish',sessionId:r.sessionId,jobId:plan.id})};
  }catch(e){if(plan)await this.media.exportOperation({op:'exportFinish',sessionId:r.sessionId,jobId:plan.id}).catch(()=>{});throw Error(exportError(e),{cause:e})}
  finally{this.busy=false;this.progress({busy:false,completed:0,total:0,label:''});for(const resolve of this.waiters)resolve();this.waiters.clear()}
 }
}
