import {create} from 'zustand';
import type {Catalog} from '../../shared/catalog';
export type Stage='welcome'|'products'|'layouts'|'templates'|'camera'|'gallery';
export interface SessionState {sessionId:string;mode:'product'|'photos'|null;productId?:string;layoutId?:string;templateId?:string;delivery:'digital';favorites:string[];stage:Stage}
const initial=():SessionState=>({sessionId:crypto.randomUUID(),mode:null,delivery:'digital',favorites:[],stage:'welcome'});
export const useSession=create<SessionState>(()=>initial());
export const resetSession=()=>useSession.setState(initial(),true);
export function begin(mode:'product'|'photos'){useSession.setState({mode,stage:mode==='product'?'products':'camera'});}
export function selectProduct(c:Catalog,id:string){const p=c.products.find(p=>p.id===id&&p.available);if(!p)return;const s=useSession.getState();const layoutId=s.layoutId&&p.layoutIds.includes(s.layoutId)?s.layoutId:undefined;const templateId=layoutId&&c.templates.some(t=>t.id===s.templateId&&t.available&&t.layoutIds.includes(layoutId))?s.templateId:undefined;useSession.setState({productId:id,layoutId,templateId});}
export function selectLayout(c:Catalog,id:string){const s=useSession.getState();if(!c.products.find(p=>p.id===s.productId)?.layoutIds.includes(id))return;useSession.setState({layoutId:id,templateId:c.templates.some(t=>t.id===s.templateId&&t.available&&t.layoutIds.includes(id))?s.templateId:undefined});}
export function selectTemplate(c:Catalog,id:string){const s=useSession.getState();if(c.templates.some(t=>t.id===id&&t.available&&s.layoutId&&t.layoutIds.includes(s.layoutId)))useSession.setState({templateId:id});}
export function navigate(c:Catalog,stage:Stage){const s=useSession.getState();const layoutId=s.layoutId;if(stage==='products'&&s.mode!=='product')return;if(stage==='layouts'&&!c.products.some(p=>p.id===s.productId&&p.available))return;if(stage==='templates'&&(!layoutId||!c.products.find(p=>p.id===s.productId)?.layoutIds.includes(layoutId)))return;if(stage==='camera'&&s.mode!=='photos'&&!(layoutId&&c.templates.some(t=>t.id===s.templateId&&t.available&&t.layoutIds.includes(layoutId))))return;useSession.setState({stage});}
export function toggleFavorite(id:string){useSession.setState(s=>({favorites:s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id]}));}
export function progress(s:SessionState){return s.mode==='photos'?{current:1,total:1}:{current:({welcome:0,products:1,layouts:2,templates:3,camera:4,gallery:4} as const)[s.stage],total:4};}
