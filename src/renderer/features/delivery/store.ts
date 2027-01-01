import {useSession} from '../../stores/session';
import {designs} from '../designs/store';
import type {DeliveryConfig,DeliveryNetwork,DesktopGrant,DeliveryReply,DeliveryAction} from '../../../shared/delivery';
import type {ExportSelection} from '../../../shared/commerce';
import {deliveryConfigSchema} from '../../../shared/delivery';
import defaults from '../../../../config/delivery.json';
class SharingStore {
 config:DeliveryConfig=deliveryConfigSchema.parse(defaults);private listeners=new Set<()=>void>();private epoch=0;private task:Promise<void>|undefined;
 view:{busy:boolean;error:string;network?:DeliveryNetwork;grant?:DesktopGrant;selection?:ExportSelection}={busy:false,error:''};
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn)}};snapshot=()=>this.view;
 private update(p:Partial<typeof this.view>){this.view={...this.view,...p};this.listeners.forEach(fn=>fn())}
 private apply(r:DeliveryReply){this.update({...(r.network?{network:r.network}:{}),...(r.grant?{grant:r.grant}:{})})}
 private async call(r:DeliveryAction,epoch=this.epoch){const reply=await window.pitik.deliveryAction(r);if(epoch===this.epoch&&r.sessionId===useSession.getState().sessionId)this.apply(reply);return reply}
 async refresh(){try{const sid=useSession.getState().sessionId;await this.call({op:'status',sessionId:sid,...(this.view.grant?{grantId:this.view.grant.id}:{})})}catch{/* Explicit actions provide recoverable errors; old session polls never repopulate the UI. */}}
 private run(fn:(sessionId:string,epoch:number)=>Promise<void>){if(this.task)return this.task;const sid=useSession.getState().sessionId,epoch=this.epoch;this.update({busy:true,error:''});this.task=(async()=>{try{await fn(sid,epoch)}catch(e){if(epoch===this.epoch)this.update({error:e instanceof Error?e.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/,''):'Connection unavailable. Try again or save to computer.'})}finally{this.task=undefined;if(epoch===this.epoch)this.update({busy:false})}})();return this.task}
 begin(selection:ExportSelection){this.epoch++;this.update({selection:structuredClone(selection),grant:undefined,error:''});useSession.setState({stage:'delivery'});return this.run(async(sid,epoch)=>{await designs.flushAll();const reply=await this.call({op:'status',sessionId:sid},epoch);if(reply.network?.state==='ready')await this.call({op:'prepare',sessionId:sid,selection},epoch)})}
 connect(address:string){return this.run(async(sid,epoch)=>{await this.call({op:'network',sessionId:sid,address,controlledNetwork:true},epoch);if(this.view.selection)await this.call({op:'prepare',sessionId:sid,selection:this.view.selection},epoch)})}
 prepare(){return this.run(async(sid,epoch)=>{if(this.view.selection){await designs.flushAll();await this.call({op:'prepare',sessionId:sid,selection:this.view.selection},epoch)}})}
 change(op:'rotate'|'revoke'){return this.run(async(sid,epoch)=>{if(this.view.grant)await this.call({op,sessionId:sid,grantId:this.view.grant.id},epoch)})}
 async settle(){await this.task}
 reset(){this.epoch++;this.update({busy:false,error:'',network:undefined,grant:undefined,selection:undefined})}
}
export const sharing=new SharingStore();
