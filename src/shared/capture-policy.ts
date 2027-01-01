import {photoCount,type Layout} from './catalog';
import {captureSettingsSchema,type CaptureSettings} from './camera';
export type CapturePolicy={mode:'free'}|{mode:'product';productId:string;layout:Layout};
export function requiredShots(policy:CapturePolicy){if(policy.mode==='free')return undefined;const count=photoCount(policy.layout);if(count<1||count>8)throw Error('This layout requires an unsupported capture count');return count;}
export function validateCapturePolicy(settings:CaptureSettings,policy:CapturePolicy){const result=captureSettingsSchema.parse(settings);const count=requiredShots(policy);if(count!==undefined&&result.shots!==count)throw Error(`This layout requires exactly ${count} shots per round`);return result;}
