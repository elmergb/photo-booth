import type {CapturePolicy} from '../../shared/capture-policy';
import type {Catalog} from '../../shared/catalog';
let policy:CapturePolicy={mode:'free'};
export const captureBinding={get:()=>structuredClone(policy),free:()=>{policy={mode:'free'}},product:(catalog:Catalog,productId:string,layoutId:string)=>{const p=catalog.products.find(p=>p.id===productId&&p.available);const layout=catalog.layouts.find(l=>l.id===layoutId);if(!p?.layoutIds.includes(layoutId)||!layout)throw Error('Select a compatible product/layout');policy={mode:'product',productId,layout:structuredClone(layout)}}};
