import type {SnapshotOperation} from '../../shared/delivery';
import type {ExportConfig,InternalExport} from '../../shared/commerce';
import type {Catalog} from '../../shared/catalog';
import type {DesignResources} from '../../shared/design/resources';
import {Worker} from 'node:worker_threads';
import path from 'node:path';
import type {CameraConfig,MediaRequest,MediaResult} from '../../shared/camera';
export class MediaClient {
 private worker:Worker;private next=0;private closed=false;private pending=new Map<number,{resolve:(r:unknown)=>void;reject:(e:unknown)=>void}>();
 activeId:string|undefined;cameraEnabled=false;
 constructor(root:string,config:CameraConfig,allowSimulation:boolean,catalog?:Catalog,resources?:DesignResources,exportConfig?:ExportConfig,protectedRoots?:string[]){this.worker=new Worker(path.join(__dirname,'media-worker.cjs'),{workerData:{root,config,allowSimulation,catalog,resources,exportConfig,protectedRoots}});this.worker.on('message',(m:{id:number;result?:unknown;error?:string})=>{const p=this.pending.get(m.id);this.pending.delete(m.id);if(m.error)p?.reject(Error(m.error));else p?.resolve(m.result)});this.worker.on('error',e=>{this.cameraEnabled=false;for(const p of this.pending.values())p.reject(e);this.pending.clear()});}
 private send<T>(request:unknown){return new Promise<T>((resolve,reject)=>{const id=++this.next;this.pending.set(id,{resolve:r=>resolve(r as T),reject});this.worker.postMessage({id,request})})}
 async request(r:MediaRequest){if(r.op!=='open'&&r.sessionId!==this.activeId)throw Error('Inactive session');if(r.op==='open'&&this.activeId&&r.sessionId!==this.activeId)throw Error('End the active session first');const result=await this.send<MediaResult>(r);if(r.op==='open')this.activeId=r.sessionId;if(r.op==='end'){this.activeId=undefined;this.cameraEnabled=false}return result;}
 snapshotOperation<T>(r:SnapshotOperation){if(r.sessionId!==this.activeId)throw Error('Inactive session');return this.send<T>(r)}
 exportOperation<T>(r:InternalExport){if(r.sessionId!==this.activeId)throw Error('Inactive session');return this.send<T>(r)}
 asset(sessionId:string,id:string,editor=false){if(sessionId!==this.activeId)throw Error('Inactive session');return this.send<{file:string;mime:string}>({op:'asset',sessionId,id,editor});}
 async interrupt(){this.cameraEnabled=false;await this.send({op:'interrupt'});this.activeId=undefined;}
 async close(){if(this.closed)return;this.closed=true;await this.interrupt();await this.worker.terminate();}
}
