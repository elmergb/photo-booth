// Future media ownership stays at session level; these contracts do not implement capture.
export interface CapturedPhoto {id:string;sessionId:string;runId:string;assetId:string;width:number;height:number}
export interface PhotoAssignment {slotId:string;photoId:string;crop:{x:number;y:number;zoom:number;rotation:number};filter:string}
export interface CustomizedProduct {id:string;sessionId:string;productId:string;layoutId:string;templateId:string;assignments:PhotoAssignment[];sceneVersion:number}
