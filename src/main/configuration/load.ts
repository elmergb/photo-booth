import fs from 'node:fs/promises';
import {existsSync,realpathSync} from 'node:fs';
import path from 'node:path';
import {validateCatalog,type Catalog} from '../../shared/catalog';
export function assetExists(root:string,p:string){try{const base=realpathSync(path.join(root,'assets'));const real=realpathSync(path.join(root,p));return real.startsWith(base+path.sep)&&existsSync(real);}catch{return false;}}
async function read(root:string){const json=async(n:string)=>JSON.parse(await fs.readFile(path.join(root,n+'.json'),'utf8')) as unknown;const [application,products,layouts,styles]=await Promise.all(['application','products','layouts','templates'].map(json));return {application,products,layouts,...styles as object};}
export async function loadCatalog(defaultRoot:string,userRoot:string):Promise<{catalog:Catalog;warning?:string}>{
 const bundled=validateCatalog(await read(path.join(defaultRoot,'config')),p=>assetExists(defaultRoot,p));
 const override=path.join(userRoot,'config');await fs.mkdir(override,{recursive:true});const snapshot=path.join(userRoot,'catalog-known-good.json');
 const exists=(p:string)=>assetExists(userRoot,p)||assetExists(defaultRoot,p);
 if(!existsSync(path.join(override,'application.json')))return {catalog:bundled};
 try{const catalog=validateCatalog(await read(override),exists);await fs.writeFile(snapshot+'.tmp',JSON.stringify(catalog));await fs.rename(snapshot+'.tmp',snapshot);return {catalog};}
 catch(e){const detail=e instanceof Error?e.message:'Invalid configuration';try{return {catalog:validateCatalog(JSON.parse(await fs.readFile(snapshot,'utf8')),exists),warning:'Configuration rejected; using the last valid catalog. '+detail};}catch{return {catalog:bundled,warning:'Configuration rejected; using bundled defaults. '+detail};}}
}
