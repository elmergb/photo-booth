import {z} from 'zod';
import type {DesignDraft} from './design/model';
import type {Photo,Recording} from './camera';
import type {DesignResources} from './design/resources';
const uuid=z.string().uuid();
export const exportConfigSchema=z.object({schemaVersion:z.literal(1),maxQuantity:z.number().int().min(1).max(999),showQuantities:z.boolean(),jpegQuality:z.number().int().min(85).max(100),reserveMB:z.number().int().min(16).max(4096),maxPixels:z.number().int().min(1000000).max(24000000),profiles:z.array(z.object({id:z.string().regex(/^[a-z]+$/),name:z.string().min(1).max(30),scale:z.number().min(1).max(3)}).strict()).min(1).max(4)}).strict();
export type ExportConfig=z.infer<typeof exportConfigSchema>;
export const commerceRequestSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('cartList'),sessionId:uuid}).strict(),z.object({op:z.literal('cartAdd'),sessionId:uuid,draftId:uuid}).strict(),z.object({op:z.literal('cartQuantity'),sessionId:uuid,id:uuid,quantity:z.number().int().min(1).max(999)}).strict(),z.object({op:z.literal('cartRemove'),sessionId:uuid,id:uuid}).strict(),z.object({op:z.literal('deliveryStatus'),sessionId:uuid}).strict()
]);
export interface CartItem {id:string;sessionId:string;draftId:string;quantity:number;createdAt:string;document:DesignDraft;previewAssetId:string|null}
export interface DeliveryStatus {photos:number;videos:number;designs:number;unexported?:{photoIds:string[];videoIds:string[];designs:{id:string;revision:number}[]};currentDesignIds?:string[];savedDesignIds?:string[]}
const ids=z.array(uuid).max(500).refine(a=>new Set(a).size===a.length,'Duplicate selection');
export const exportSelectionSchema=z.object({photoIds:ids,designIds:ids.max(24),videoIds:ids,format:z.enum(['png','jpeg']),photoFormat:z.enum(['original','jpeg']),mirrorPhotos:z.boolean(),profile:z.string().regex(/^[a-z]+$/)}).strict().refine(s=>s.photoIds.length+s.designIds.length+s.videoIds.length>0,'Choose something to save');
export type ExportSelection=z.infer<typeof exportSelectionSchema>;
export const exportActionSchema=z.discriminatedUnion('op',[z.object({op:z.literal('start'),sessionId:uuid,selection:exportSelectionSchema}).strict(),z.object({op:z.literal('retry'),sessionId:uuid,jobId:uuid}).strict(),z.object({op:z.literal('open'),sessionId:uuid,jobId:uuid}).strict()]);
export type ExportAction=z.infer<typeof exportActionSchema>;
export interface ExportItem {id:string;kind:'photo'|'design'|'video';sourceId:string;name:string;status:'pending'|'saved'|'failed';error?:string;revision?:number;fingerprint?:string;quantity?:number;document?:DesignDraft;width?:number;height?:number}
export interface ExportPlan {id:string;sessionId:string;selection:ExportSelection;items:ExportItem[];photos:Photo[];videos:Recording[]}
export interface ExportProgress {busy:boolean;completed:number;total:number;label:string}
export interface ExportResult {id:string;status:'completed'|'partial'|'failed';items:ExportItem[]}
export interface ExportReply {cancelled?:boolean;result?:ExportResult}
export interface RenderTask {token:string;draft:DesignDraft;photos:Photo[];resources:DesignResources;width:number;height:number}
export const renderReplySchema=z.object({token:uuid,bytes:z.instanceof(Uint8Array).refine(b=>b.byteLength<=100000000).optional(),error:z.string().max(300).optional()}).strict();
export const internalExportSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('exportPrepare'),sessionId:uuid,destination:z.string().min(1).max(4000),selection:exportSelectionSchema}).strict(),z.object({op:z.literal('exportPlan'),sessionId:uuid,jobId:uuid}).strict(),z.object({op:z.literal('exportStep'),sessionId:uuid,jobId:uuid,itemId:uuid,bytes:z.instanceof(Uint8Array).refine(b=>b.byteLength<=100000000).optional(),error:z.string().max(300).optional()}).strict(),z.object({op:z.literal('exportFinish'),sessionId:uuid,jobId:uuid}).strict(),z.object({op:z.literal('exportFolder'),sessionId:uuid,jobId:uuid}).strict()
]);
export type InternalExport=z.infer<typeof internalExportSchema>;
export function outputSize(d:DesignDraft,config:ExportConfig,profile:string){const p=config.profiles.find(p=>p.id===profile);if(!p)throw Error('Choose an available image size');const width=Math.round(d.snapshot.layout.width*p.scale),height=Math.round(d.snapshot.layout.height*p.scale);if(width*height>config.maxPixels||width>12000||height>12000)throw Error('This image size is too large. Choose Standard.');return {width,height}}
