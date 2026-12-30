import type {Catalog} from './catalog';
export interface Bootstrap {catalog:Catalog;warning?:string}
export interface PitikApi {bootstrap:()=>Promise<Bootstrap>;setFullscreen:(value:boolean)=>Promise<void>}
declare global {interface Window {pitik:PitikApi}}
