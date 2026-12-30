import type {Photo,Recording,CaptureSettings} from './camera';
export interface Session {id:string;createdAt:string;status:'active'|'sealed'|'interrupted'}
export interface CaptureRun {id:string;sessionId:string;settings:CaptureSettings;status:'running'|'completed'|'cancelled'|'error'|'interrupted'}
export interface CapturedPhoto extends Photo {sessionId:string}
export interface RecordedVideo extends Recording {sessionId:string}
export interface MediaAsset {id:string;kind:'original'|'thumbnail'|'video';mime:string;status:'pending'|'ready'|'unverified'|'failed'}
export interface PhotoThumbnail {assetId:string;photoId:string;presentationMirrored:boolean}
export interface PhotoAssignment {slotId:string;photoId:string;crop:{x:number;y:number;zoom:number;rotation:number};filter:string}
export interface CustomizedProduct {id:string;sessionId:string;productId:string;layoutId:string;templateId:string;assignments:PhotoAssignment[];sceneVersion:number}
