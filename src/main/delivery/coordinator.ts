import type {MediaClient} from '../media/client';
import type {ExportCoordinator} from '../export/coordinator';
import {randomUUID} from 'node:crypto';
import {deliveryActionSchema,type DeliveryReply,type SnapshotInfo} from '../../shared/delivery';
import {DeliveryService} from './service';
import {removeSnapshot} from './owned-storage';
export class DeliveryCoordinator {
 constructor(readonly service:DeliveryService,private media:MediaClient,private exporter:ExportCoordinator){}
 async action(raw:unknown):Promise<DeliveryReply>{const r=deliveryActionSchema.parse(raw);if(r.sessionId!==this.media.activeId)throw Error('This session is no longer active');
  if(r.op==='status'){return {network:this.service.status(),...('grantId'in r&&r.grantId?{grant:await this.service.registry.desktop(this.service.registry.owned(r.sessionId,r.grantId))}:{})}}
  if(r.op==='network')return {network:await this.service.start(r.address,r.controlledNetwork)};
  if(r.op==='prepare'){if(r.selection.videoIds.length&&!this.service.config.allowVideoDownload)throw Error('Video sharing is unavailable');const info=await this.media.snapshotOperation<SnapshotInfo>({op:'snapshotInfo',sessionId:r.sessionId,selection:r.selection});if(info.fileCount>this.service.config.maxFiles)throw Error('Choose fewer files for this link');const origin=this.service.origin(),existing=this.service.registry.reusable(r.sessionId,info.key,origin);if(existing)return {network:this.service.status(),grant:await this.service.registry.desktop(existing)};const release=await this.service.registry.reserve(info.estimateBytes),snapshotId=randomUUID();
   try{const snapshot=await this.exporter.prepareDelivery(r.sessionId,snapshotId,r.selection,info.key);if(this.service.origin()!==origin)throw Error('The network changed. Try again.');const record=await this.service.registry.register(snapshot,origin);return {network:this.service.status(),grant:await this.service.registry.desktop(record)}}catch(e){await removeSnapshot(this.service.registry.root,snapshotId).catch(()=>{});throw e}finally{release()}}
  const record=this.service.registry.owned(r.sessionId,r.grantId);if(r.op==='rotate'){if(record.origin!==this.service.origin())throw Error('The network changed. Prepare a new link.');await this.service.registry.rotate(record)}else if(r.op==='revoke')await this.service.registry.revoke(record);else this.service.registry.authenticate(record.snapshot.id,record.token);return {network:this.service.status(),grant:await this.service.registry.desktop(record)};
 }
}
