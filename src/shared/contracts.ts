import type {Catalog} from './catalog';
import type {CameraConfig,MediaRequest,MediaResult} from './camera';
export interface Bootstrap {catalog:Catalog;warning?:string;camera?:CameraConfig;version?:string}
export interface PitikApi {bootstrap:()=>Promise<Bootstrap>;setFullscreen:(value:boolean)=>Promise<void>;media:(request:MediaRequest)=>Promise<MediaResult>;cameraAccess:(sessionId:string,enabled:boolean)=>Promise<void>;onInterrupt:(fn:(reason:string)=>void)=>()=>void;closeReady:()=>void;onFullscreen:(fn:(enabled:boolean)=>void)=>()=>void}
declare global {interface Window {pitik:PitikApi}}
