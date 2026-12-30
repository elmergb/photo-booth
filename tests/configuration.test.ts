// @vitest-environment node
import {it,expect} from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {loadCatalog} from '../src/main/configuration/load';
it('falls back on malformed overrides, then preserves the last validated catalog',async()=>{const user=await fs.mkdtemp(path.join(os.tmpdir(),'pitik-config-'));try{let r=await loadCatalog(process.cwd(),user);expect(r.warning).toBeUndefined();await fs.cp('config',path.join(user,'config'),{recursive:true});r=await loadCatalog(process.cwd(),user);expect(r.warning).toBeUndefined();await fs.writeFile(path.join(user,'config/products.json'),'invalid');r=await loadCatalog(process.cwd(),user);expect(r.warning).toContain('last valid');expect(r.catalog.products).toHaveLength(10);await fs.rm(path.join(user,'catalog-known-good.json'));r=await loadCatalog(process.cwd(),user);expect(r.warning).toContain('bundled defaults')}finally{await fs.rm(user,{recursive:true,force:true})}});
