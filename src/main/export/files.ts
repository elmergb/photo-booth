import fs from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export const inside=(target:string,root:string)=>target===root||target.startsWith(root+path.sep);
export async function destinationRoot(destination:string,protectedRoots:string[],date:string){
 if(!path.isAbsolute(destination))throw Error('Choose an available folder');
 const base=await fs.realpath(destination);if(!(await fs.stat(base)).isDirectory())throw Error('Choose a folder');
 for(const root of protectedRoots){const real=await fs.realpath(root).catch(()=>path.resolve(root));if(inside(base,real))throw Error('Choose a folder outside Pitik temporary and application storage');}
 const stamp=new Date(date).toISOString().replace('T','_').replace(/[-:]/g,'').slice(0,15);
 for(let n=0;n<1000;n++){const folder=path.join(base,'Pitik_'+stamp+(n?'_'+n:''));try{await fs.mkdir(folder);return await fs.realpath(folder)}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e}}
 throw Error('Choose a different folder');
}
export function exportError(e:unknown){const code=(e as NodeJS.ErrnoException)?.code;if(code==='ENOSPC')return 'Not enough space. Free space or choose another drive.';if(code==='EACCES'||code==='EPERM'||code==='EROFS')return 'This folder cannot be written. Check permissions or choose another folder.';if(code==='ENOENT'||code==='ENODEV'||code==='EIO')return 'A file or drive is unavailable. Reconnect the drive and retry.';if(code==='EEXIST')return 'A file already uses that name. Save again to a new folder.';return e instanceof Error&&!/[A-Z]:[\\/]|\/Users\/|\/home\//i.test(e.message)?e.message.slice(0,200):'This item could not be saved. Try again.';}
export async function verifyRoot(folder:string){const real=await fs.realpath(folder);if(real!==folder||(await fs.lstat(folder)).isSymbolicLink())throw Error('The destination folder changed. Save again to a new folder.');}
export async function publishFile(folder:string,relative:string,write:(partial:string)=>Promise<void>,verify:(partial:string)=>Promise<void>){
 await verifyRoot(folder);const final=path.join(folder,relative);if(!inside(final,folder)||path.isAbsolute(relative)||relative.includes('..'))throw Error('Invalid export filename');
 const parent=path.dirname(final);await fs.mkdir(parent,{recursive:true});if(await fs.realpath(parent)!==parent)throw Error('The destination folder changed');
 const partial=path.join(parent,'.'+path.basename(final)+'.'+randomUUID()+'.partial');
 try{await write(partial);await verify(partial);const handle=await fs.open(partial,'r+');try{await handle.sync()}finally{await handle.close()}
  try{await fs.link(partial,final)}catch(e){if(!['EPERM','ENOTSUP','EOPNOTSUPP','EXDEV','ENOSYS'].includes((e as NodeJS.ErrnoException).code??''))throw e;await fs.copyFile(partial,final,constants.COPYFILE_EXCL)}
  await verify(final);await fs.unlink(partial);
 }catch(e){await fs.unlink(partial).catch(()=>{});throw e}
}
