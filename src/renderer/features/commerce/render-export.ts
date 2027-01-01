import {StaticCanvas,Canvas2dFilterBackend,setFilterBackend,config} from 'fabric';
import {buildScene,clearImageCache,documentSize} from '../designs/render';
export async function renderExport(){let canvas:StaticCanvas|undefined;const task=await window.pitik.renderTask();try{
 setFilterBackend(new Canvas2dFilterBackend());config.perfLimitSizeTotal=24000000;config.maxCacheSideLimit=12000;
 canvas=new StaticCanvas(document.createElement('canvas'),{width:task.width,height:task.height,enableRetinaScaling:false,renderOnAddRemove:false,imageSmoothingEnabled:true});
 const size=documentSize(task.draft);canvas.setViewportTransform([task.width/size.width,0,0,task.height/size.height,0,0]);
 await buildScene(canvas,task.draft,task.photos,task.resources,false,()=>false,'original');canvas.getContext().imageSmoothingQuality='high';canvas.renderAll();
 const blob=await new Promise<Blob>((resolve,reject)=>canvas!.getElement().toBlob(b=>b?resolve(b):reject(Error('Image encoding failed')),'image/png'));
 await window.pitik.renderDone({token:task.token,bytes:new Uint8Array(await blob.arrayBuffer())});
 }catch{await window.pitik.renderDone({token:task.token,error:'The design could not be prepared'})}finally{await canvas?.dispose();clearImageCache()}}
