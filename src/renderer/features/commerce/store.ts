import {useSession,type Stage} from '../../stores/session';
import {designs} from '../designs/store';
import type {CartItem,DeliveryStatus,ExportConfig,ExportProgress,ExportResult,ExportSelection} from '../../../shared/commerce';
import defaults from '../../../../config/export.json';
import {exportConfigSchema} from '../../../shared/commerce';
class CommerceStore {
 private listeners=new Set<()=>void>();private task:Promise<void>|undefined;
 config:ExportConfig=exportConfigSchema.parse(defaults);
 view:{cart:CartItem[];delivery?:DeliveryStatus;busy:boolean;error:string;progress:ExportProgress;result?:ExportResult;method:'computer'|'qr';selection?:ExportSelection;mode:'photos'|'cart'|'everything';origin:Stage}={cart:[],busy:false,error:'',progress:{busy:false,completed:0,total:0,label:''},method:'computer',mode:'photos',origin:'gallery'};
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn)}};snapshot=()=>this.view;
 private update(p:Partial<typeof this.view>){this.view={...this.view,...p};this.listeners.forEach(fn=>fn())}
 progress=(value:ExportProgress)=>this.update({progress:value});
 async load(){const r=await window.pitik.media({op:'cartList',sessionId:useSession.getState().sessionId});this.update({cart:r.cart??[],error:''});await this.refreshStatus()}
 async refreshStatus(){const r=await window.pitik.media({op:'deliveryStatus',sessionId:useSession.getState().sessionId});this.update({delivery:r.delivery})}
 async add(id:string){if(this.view.busy)return;await designs.flushAll();const r=await window.pitik.media({op:'cartAdd',sessionId:useSession.getState().sessionId,draftId:id});this.update({cart:r.cart??[],error:''})}
 async quantity(id:string,quantity:number){const r=await window.pitik.media({op:'cartQuantity',sessionId:useSession.getState().sessionId,id,quantity});this.update({cart:r.cart??[]})}
 async remove(id:string){const r=await window.pitik.media({op:'cartRemove',sessionId:useSession.getState().sessionId,id});this.update({cart:r.cart??[]})}
 async open(mode:'photos'|'cart'|'everything',method:'computer'|'qr'='computer'){await designs.flushAll();await this.load();this.update({mode,method,selection:undefined,origin:useSession.getState().stage==='export'?this.view.origin:useSession.getState().stage,result:undefined,error:''});useSession.setState({stage:'export'})}
 setMethod(method:'computer'|'qr'){this.update({method})}
 resumeSelection(selection:ExportSelection,method:'computer'|'qr'){this.update({selection:structuredClone(selection),method,result:undefined,error:''});useSession.setState({stage:'export'})}
 start(selection:ExportSelection,retry=false){if(this.task)return this.task;this.update({busy:true,error:''});this.task=(async()=>{try{await designs.flushAll();const reply=await window.pitik.exportAction(retry&&this.view.result?{op:'retry',sessionId:useSession.getState().sessionId,jobId:this.view.result.id}:{op:'start',sessionId:useSession.getState().sessionId,selection});if(reply.result){this.update({result:reply.result});await this.refreshStatus()}}catch(e){this.update({error:e instanceof Error?e.message:'Saving failed. Try again.'})}finally{this.task=undefined;this.update({busy:false})}})();return this.task}
 async openFolder(){if(this.view.result)await window.pitik.exportAction({op:'open',sessionId:useSession.getState().sessionId,jobId:this.view.result.id})}
 async settle(){await this.task}
 reset(){this.update({cart:[],selection:undefined,delivery:undefined,busy:false,error:'',result:undefined,progress:{busy:false,completed:0,total:0,label:''},mode:'photos',origin:'gallery'})}
}
export const commerce=new CommerceStore();
