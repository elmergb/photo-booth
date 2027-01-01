import {app,protocol,dialog} from 'electron';
import {startPhase2} from './phase2';
import path from 'node:path';
const dataOverride=app.commandLine.getSwitchValue('user-data-dir');
if(dataOverride&&path.isAbsolute(dataOverride))app.setPath('userData',dataOverride);
protocol.registerSchemesAsPrivileged([{scheme:'pitik',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);
app.setName('Pitik');
app.whenReady().then(async()=>{if(process.argv.includes('--native-smoke')){const {smoke}=await import('./native-smoke');await smoke();app.quit();return;}await startPhase2();}).catch(e=>{dialog.showErrorBox('Pitik startup error',e instanceof Error?e.message:String(e));app.quit()});
