import {parentPort,workerData} from 'node:worker_threads';
import {MediaStorage} from './storage';
import type {CameraConfig,MediaRequest} from '../../shared/camera';
const data=workerData as {root:string;config:CameraConfig;allowSimulation:boolean};
const storage=new MediaStorage(data.root,data.config,data.allowSimulation);
let queue=storage.initialize();
parentPort!.on('message',(m:{id:number;request:MediaRequest|{op:'asset';sessionId:string;id:string}|{op:'interrupt'}})=>{queue=queue.then(async()=>{try{const r=m.request;const result=r.op==='asset'?await storage.asset(r.sessionId,r.id):r.op==='interrupt'?await storage.interrupt():await storage.handle(r);parentPort!.postMessage({id:m.id,result:result??{}})}catch(e){parentPort!.postMessage({id:m.id,error:e instanceof Error?e.message:'Media operation failed'})}}).catch(e=>{parentPort!.postMessage({id:m.id,error:String(e)})});});
