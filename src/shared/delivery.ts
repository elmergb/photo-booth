import {z} from 'zod';
import {exportSelectionSchema,type ExportSelection} from './commerce';
const uuid=z.string().uuid();
export const deliveryConfigSchema=z.object({enabled:z.boolean(),expirationMinutes:z.number().int().min(1).max(60),preferredPort:z.number().int().min(1024).max(65400),portAttempts:z.number().int().min(1).max(10),wifiName:z.string().max(48),allowZipDownload:z.boolean(),allowIndividualDownload:z.boolean(),allowVideoDownload:z.boolean(),includeOriginalPhotosByDefault:z.boolean(),includeSelectedDesignsByDefault:z.boolean(),includeVideosByDefault:z.boolean(),storageBudgetMB:z.number().int().min(64).max(8192),maxSnapshotMB:z.number().int().min(16).max(2048),reserveMB:z.number().int().min(32).max(4096),maxSnapshots:z.number().int().min(1).max(30),maxFiles:z.number().int().min(1).max(500),maxConcurrentDownloads:z.number().int().min(1).max(16),maxDownloadsPerDelivery:z.number().int().min(1).max(8),maxDownloadsPerClient:z.number().int().min(1).max(4),maxTransferSeconds:z.number().int().min(10).max(300)}).strict().refine(c=>c.maxSnapshotMB<=c.storageBudgetMB,'Snapshot budget exceeds total budget');
export type DeliveryConfig=z.infer<typeof deliveryConfigSchema>;
export interface NetworkChoice {address:string;name:string;virtual:boolean}
export type NetworkState='disabled'|'no-network'|'selection-required'|'ready'|'network-changed'|'unavailable';
export interface DeliveryNetwork {state:NetworkState;choices:NetworkChoice[];selected?:string;port?:number;wifiName:string;message?:string}
export interface SnapshotFile {id:string;kind:'photo'|'design'|'video';name:string;relative:string;mime:string;bytes:number;width?:number;height?:number;duration?:number;thumbnail?:string}
export interface DeliverySnapshot {id:string;ownerSessionId:string;sourceKey:string;files:SnapshotFile[];bytes:number;coverage:{photoIds:string[];videoIds:string[];designs:{id:string;revision:number}[]}}
export type GrantState='ready'|'expired'|'revoked'|'cleanup-pending'|'cleaned';
export interface DesktopGrant {id:string;expiresAt:number;state:GrantState;qrDataUrl:string;coverage:DeliverySnapshot['coverage'];counts:{photos:number;designs:number;videos:number};previews:{id:string;kind:SnapshotFile['kind'];name:string;dataUrl?:string}[]}
export interface DeliveryReply {network?:DeliveryNetwork;grant?:DesktopGrant}
export const deliveryActionSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('status'),sessionId:uuid,grantId:uuid.optional()}).strict(),
 z.object({op:z.literal('network'),sessionId:uuid,address:z.string().max(45),controlledNetwork:z.literal(true)}).strict(),
 z.object({op:z.literal('prepare'),sessionId:uuid,selection:exportSelectionSchema}).strict(),
 z.object({op:z.literal('rotate'),sessionId:uuid,grantId:uuid}).strict(),
 z.object({op:z.literal('revoke'),sessionId:uuid,grantId:uuid}).strict(),
 z.object({op:z.literal('done'),sessionId:uuid,grantId:uuid}).strict()
]);
export type DeliveryAction=z.infer<typeof deliveryActionSchema>;
export const snapshotOperationSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('snapshotInfo'),sessionId:uuid,selection:exportSelectionSchema}).strict(),
 z.object({op:z.literal('snapshotPrepare'),sessionId:uuid,snapshotId:uuid,selection:exportSelectionSchema}).strict(),
 z.object({op:z.literal('snapshotManifest'),sessionId:uuid,snapshotId:uuid,jobId:uuid,sourceKey:z.string().regex(/^[a-f0-9]{64}$/)}).strict()
]);
export type SnapshotOperation=z.infer<typeof snapshotOperationSchema>;
export interface SnapshotInfo {key:string;estimateBytes:number;fileCount:number}
export interface SnapshotRequest {sessionId:string;snapshotId:string;selection:ExportSelection}
