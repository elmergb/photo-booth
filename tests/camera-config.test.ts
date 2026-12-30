// @vitest-environment node
import {it,expect} from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {loadCameraConfig} from '../src/main/configuration/camera';
it('validates camera overrides and falls back to known-good then bundled defaults',async()=>{const user=await fs.mkdtemp(path.join(os.tmpdir(),'pitik-camera-config-'));try{await fs.mkdir(path.join(user,'config'));let result=await loadCameraConfig(process.cwd(),user);expect(result.config.defaults.video).toBe(false);expect(result.warning).toBeUndefined();const file=path.join(user,'config/camera.json');await fs.writeFile(file,JSON.stringify({...result.config,inactivityMinutes:12}));result=await loadCameraConfig(process.cwd(),user);expect(result.config.inactivityMinutes).toBe(12);await fs.writeFile(file,'{"schemaVersion":999}');result=await loadCameraConfig(process.cwd(),user);expect(result.config.inactivityMinutes).toBe(12);expect(result.warning).toContain('last valid');await fs.unlink(file+'.good');result=await loadCameraConfig(process.cwd(),user);expect(result.config.inactivityMinutes).toBe(10);expect(result.warning).toContain('bundled');}finally{await fs.rm(user,{recursive:true,force:true})}});
