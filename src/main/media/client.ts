import {Worker} from 'node:worker_threads';
import path from 'node:path';
import type {CameraConfig,MediaRequest,MediaResult} from '../../shared/camera';
export class MediaClient {
 private worker:Worker;private next=0;private closed=false;private pending=new Map<number,{resolve:(r:unknown)=>void;reject:(e:unknown)=>void}>();
 activeId:string|undefined;cameraEnabled=false;
 constructor(root:string,config:CameraConfig,allowSimulation:boolean){this.worker=new Worker(path.join(__dirname,'media-worker.cjs'),{workerData:{root,config,allowSimulation}});this.worker.on('message',(m:{id:number;result?:unknown;error?:string})=>{const p=this.pending.get(m.id);this.pending.delete(m.id);if(m.error)p?.reject(Error(m.error));else p?.resolve(m.result)});this.worker.on('error',e=>{this.cameraEnabled=false;for(const p of this.pending.values())p.reject(e);this.pending.clear()});}
 private send<T>(request:unknown){return new Promise<T>((resolve,reject)=>{const id=++this.next;this.pending.set(id,{resolve:r=>resolve(r as T),reject});this.worker.postMessage({id,request})})}
 async request(r:MediaRequest){if(r.op!=='open'&&r.sessionId!==this.activeId)throw Error('Inactive session');if(r.op==='open'&&this.activeId&&r.sessionId!==this.activeId)throw Error('End the active session first');const result=await this.send<MediaResult>(r);if(r.op==='open')this.activeId=r.sessionId;if(r.op==='end'){this.activeId=undefined;this.cameraEnabled=false}return result;}
 asset(sessionId:string,id:string){if(sessionId!==this.activeId)throw Error('Inactive session');return this.send<{file:string;mime:string}>({op:'asset',sessionId,id});}
 async interrupt(){this.cameraEnabled=false;await this.send({op:'interrupt'});this.activeId=undefined;}
 async close(){if(this.closed)return;this.closed=true;await this.interrupt();await this.worker.terminate();}
}
