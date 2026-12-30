import {contextBridge,ipcRenderer} from 'electron';
import type {PitikApi} from '../shared/contracts';
const api:PitikApi={bootstrap:()=>ipcRenderer.invoke('pitik:bootstrap'),setFullscreen:(value)=>ipcRenderer.invoke('pitik:fullscreen',value)};
contextBridge.exposeInMainWorld('pitik',Object.freeze(api));
