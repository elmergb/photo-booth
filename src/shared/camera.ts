import {commerceRequestSchema,type CartItem,type DeliveryStatus} from './commerce';
import {draftRequestSchema} from './design/resources';
import type {DesignDraft} from './design/model';
import {z} from 'zod';
export const captureSettingsSchema=z.object({countdown:z.number().int().min(3).max(15),shots:z.number().int().min(1).max(8),rounds:z.number().int().min(1).max(3),preparation:z.number().int().min(0).max(15),mirrorPreview:z.boolean(),saveAsShown:z.boolean(),sound:z.boolean(),video:z.boolean(),consent:z.boolean(),videoMode:z.enum(['continuous','per-shot']),clipSeconds:z.number().int().min(1).max(15)}).strict().refine(s=>!s.video||s.consent,{message:'Recording requires your explicit consent',path:['consent']});
export type CaptureSettings=z.infer<typeof captureSettingsSchema>;
export const cameraConfigSchema=z.object({schemaVersion:z.literal(1),defaults:captureSettingsSchema,inactivityMinutes:z.number().positive().max(120),warningSeconds:z.number().int().min(5).max(300),reserveMB:z.number().min(16).max(4096),videoBitsPerSecond:z.number().int().min(250000).max(12000000),interruptedRetentionHours:z.number().min(1).max(72)}).strict().refine(c=>!c.defaults.video&&!c.defaults.consent,{message:'Default recording and consent must be off'});
export type CameraConfig=z.infer<typeof cameraConfigSchema>;
export const captureTotal=(s:CaptureSettings)=>s.shots*s.rounds;
export const estimatedSeconds=(s:CaptureSettings)=>captureTotal(s)*s.countdown+(s.rounds-1)*s.preparation;
export const savedMirror=(s:Pick<CaptureSettings,'mirrorPreview'|'saveAsShown'>)=>s.saveAsShown&&s.mirrorPreview;
export function estimateBytes(s:CaptureSettings,width:number,height:number,bitrate:number){return Math.ceil(width*height*4*captureTotal(s)+(s.video?(s.videoMode==='continuous'?estimatedSeconds(s):Math.min(s.countdown,s.clipSeconds)*captureTotal(s))*bitrate/8:0));}
export interface Photo {id:string;runId:string;order:number;width:number;height:number;mirrored:boolean;createdAt:string;originalId:string;thumbnailId:string|null;source:'camera'|'simulation'}
export interface Recording {id:string;runId:string;photoId:string|null;mode:'continuous'|'per-shot';mime:string;status:string;assetId:string;bytes:number;duration:number|null}
export interface SessionMedia {photos:Photo[];videos:Recording[]}
export const uuid=z.string().uuid();
const bytes=z.instanceof(Uint8Array).refine(b=>b.byteLength>0&&b.byteLength<=32*1024*1024,'Media payload must be 1 byte to 32MB');
const scope={sessionId:uuid};
export const mediaRequestSchema=z.discriminatedUnion('op',[
 ...commerceRequestSchema.options,...draftRequestSchema.options,z.object({op:z.literal('capturePolicy'),...scope,mode:z.enum(['free','product']),productId:z.string().optional(),layoutId:z.string().optional()}).strict(),z.object({op:z.literal('open'),...scope}),z.object({op:z.literal('list'),...scope}),z.object({op:z.literal('end'),...scope}),
 z.object({op:z.literal('startRun'),...scope,runId:uuid,settings:captureSettingsSchema,width:z.number().int().min(1).max(8192),height:z.number().int().min(1).max(8192)}),
 z.object({op:z.literal('finishRun'),...scope,runId:uuid,status:z.enum(['completed','cancelled','error'])}),
 z.object({op:z.literal('photo'),...scope,runId:uuid,id:uuid,index:z.number().int().min(0).max(23),bytes,mirrored:z.boolean(),source:z.enum(['camera','simulation'])}),
 z.object({op:z.literal('startVideo'),...scope,id:uuid,assetId:uuid,runId:uuid,photoId:uuid.nullable(),mode:z.enum(['continuous','per-shot']),mime:z.enum(['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'])}),
 z.object({op:z.literal('videoChunk'),...scope,id:uuid,index:z.number().int().min(0).max(100000),bytes:bytes.refine(b=>b.byteLength<=1024*1024,'Chunk exceeds 1MB')}),
 z.object({op:z.literal('finishVideo'),...scope,id:uuid}),z.object({op:z.literal('confirmVideo'),...scope,id:uuid,duration:z.number().nonnegative().max(86400)}),z.object({op:z.literal('failVideo'),...scope,id:uuid})
]);
export type MediaRequest=z.infer<typeof mediaRequestSchema>;
export interface MediaResult {cart?:CartItem[];delivery?:DeliveryStatus;drafts?:{document:DesignDraft;previewAssetId:string|null}[];draft?:{document:DesignDraft;previewAssetId:string|null};photos?:Photo[];videos?:Recording[];photo?:Photo;warning?:string;freeBytes?:number;estimatedBytes?:number;video?:Recording}
export const mediaUrl=(sessionId:string,id:string)=>`pitik://media/${sessionId}/${id}`;
