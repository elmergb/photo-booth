import type {DeliveryAction,DeliveryReply,DeliveryConfig} from './delivery';
import type {ExportAction,ExportReply,ExportProgress,ExportConfig,RenderTask} from './commerce';
import type {DesignResources} from './design/resources';
import type {Catalog} from './catalog';
import type {CameraConfig,MediaRequest,MediaResult} from './camera';
export interface Bootstrap {deliveryConfig?:DeliveryConfig;exportConfig?:ExportConfig;designResources?:DesignResources;catalog:Catalog;warning?:string;camera?:CameraConfig;version?:string}
export interface PitikApi {deliveryAction:(request:DeliveryAction)=>Promise<DeliveryReply>;exportAction:(request:ExportAction)=>Promise<ExportReply>;onExportProgress:(fn:(value:ExportProgress)=>void)=>()=>void;renderTask:()=>Promise<RenderTask>;renderDone:(reply:{token:string;bytes?:Uint8Array;error?:string})=>Promise<void>;bootstrap:()=>Promise<Bootstrap>;setFullscreen:(value:boolean)=>Promise<void>;media:(request:MediaRequest)=>Promise<MediaResult>;cameraAccess:(sessionId:string,enabled:boolean)=>Promise<void>;onInterrupt:(fn:(reason:string)=>void)=>()=>void;closeReady:()=>void;onFullscreen:(fn:(enabled:boolean)=>void)=>()=>void}
declare global {interface Window {pitik:PitikApi}}
