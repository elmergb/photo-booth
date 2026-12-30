import {_electron as electron} from 'playwright';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'pitik-e2e-'));
await fs.mkdir('docs/screenshots',{recursive:true});
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const flags=['--user-data-dir='+temp,...(process.env.PITIK_DPI?['--force-device-scale-factor='+process.env.PITIK_DPI]:[])];
const app=await electron.launch({...(process.env.PITIK_PACKAGED_EXE?{executablePath:process.env.PITIK_PACKAGED_EXE,args:flags}:{args:['.',...flags]}),env,timeout:60000});
const page=await app.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(15000);page.on('pageerror',e=>console.error('Renderer:',e.message));
try{
 await page.getByRole('heading',{name:/Ready, set/}).waitFor();
 const initialDevicePixelRatio=await page.evaluate(()=>devicePixelRatio);
 await page.context().setOffline(true);await page.reload();await page.getByRole('heading',{name:/Ready, set/}).waitFor();
 await page.keyboard.press('Tab');
 await page.getByRole('button',{name:'Enter fullscreen'}).click();if(!await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen()))throw Error('Fullscreen did not activate');await page.getByRole('button',{name:'Exit fullscreen'}).click();
 const screenshot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await page.screenshot({path:'docs/screenshots/'+name+'.png'});console.log('Screenshot: '+name)};
 if(process.env.PITIK_DPI)await screenshot('welcome-native-scale');
 const review=async name=>{for(const size of [{width:1366,height:768},{width:1440,height:900},{width:1920,height:1080},{width:980,height:700}]){await page.setViewportSize(size);await screenshot(name+'-'+size.width);if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight))throw Error(name+' overflow at '+size.width)}await page.setViewportSize({width:1366,height:768});};
 for(const size of [{width:1366,height:768},{width:1440,height:900},{width:1920,height:1080},{width:980,height:700}]){await page.setViewportSize(size);await screenshot('welcome-'+size.width);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);if(overflow)throw Error('Welcome overflow at '+size.width);}
 await page.setViewportSize({width:1366,height:768});
 await page.getByRole('button',{name:/Choose a Product/}).click();await review('products');
 await page.getByRole('button',{name:'Single Portrait',exact:true}).click();await page.getByRole('button',{name:'Pick a layout'}).click();await review('layouts');
 await page.getByRole('button',{name:'Single portrait',exact:true}).click();await page.getByRole('button',{name:'Choose Style'}).click();await page.getByRole('button',{name:'Select Retro Paint'}).click();await review('templates');
 await page.getByRole('textbox',{name:'Search templates'}).fill('no-result');await page.getByRole('heading',{name:'No styles found'}).waitFor();await page.getByRole('button',{name:'Reset filters'}).click();
 await page.getByRole('button',{name:'Use this design'}).click();await page.getByRole('heading',{name:/Good moments ahead/}).waitFor();await review('camera-boundary');
 await page.getByRole('button',{name:'Back to welcome'}).click();await page.getByRole('button',{name:/Just Take Photos/}).click();await page.getByRole('heading',{name:'Just you. And the moment.'}).waitFor();
 const security=await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];const p=w.webContents.getLastWebPreferences();return {sandbox:p.sandbox,nodeIntegration:p.nodeIntegration,contextIsolation:p.contextIsolation}});
 if(!security.sandbox||security.nodeIntegration||!security.contextIsolation)throw Error('Security preferences failed');
 if(errors.length)throw Error(errors.join('\n'));await fs.writeFile('docs/e2e-'+(process.env.PITIK_PACKAGED_EXE?'packaged':'development')+'-result.json',JSON.stringify({status:'pass',packaged:!!process.env.PITIK_PACKAGED_EXE,offlineReload:true,fullscreen:true,initialDevicePixelRatio,devicePixelRatioAfterViewportOverride:await page.evaluate(()=>devicePixelRatio),security,screenshots:await fs.readdir('docs/screenshots'),pageErrors:errors},null,2));console.log('PASS: both branches, offline reload, fullscreen, search/reset, sizes, security and screenshots');
}finally{await app.close();await fs.rm(temp,{recursive:true,force:true})}
