import {z} from 'zod';
export const localAsset=z.string().regex(/^assets\/[a-z0-9/-]+\.(svg|png|jpg|webp)$/);
export const resourcesSchema=z.object({schemaVersion:z.literal(1),stickers:z.array(z.object({id:z.string().regex(/^[a-z0-9-]+$/),name:z.string().min(1).max(60),category:z.string().min(1).max(40),asset:localAsset}).strict()).max(300)}).strict().superRefine((r,ctx)=>{if(new Set(r.stickers.map(s=>s.id)).size!==r.stickers.length)ctx.addIssue({code:'custom',path:['stickers'],message:'Duplicate sticker IDs'})});
export type DesignResources=z.infer<typeof resourcesSchema>;
export const draftRequestSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('draftList'),sessionId:z.string().uuid()}).strict(),
 z.object({op:z.literal('draftSave'),sessionId:z.string().uuid(),document:z.unknown(),expectedRevision:z.number().int().nonnegative(),thumbnail:z.instanceof(Uint8Array).optional()}).strict(),
 z.object({op:z.literal('draftDelete'),sessionId:z.string().uuid(),id:z.string().uuid(),removeFromCart:z.boolean().optional()}).strict()
]);
