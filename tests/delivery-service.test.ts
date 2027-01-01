// @vitest-environment node
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {EventEmitter} from 'node:events';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs/promises';
import path from 'node:path';
import {DeliveryService} from '../src/main/delivery/service';
import {deliveryConfigSchema} from '../src/shared/delivery';
import defaults from '../config/delivery.json';
const config=deliveryConfigSchema.parse(defaults),address='192.168.80.1';let root:string,service:DeliveryService,attempts:{port:number;address:string}[],failures=0,errorCode='EADDRINUSE',interfaces:ReturnType<typeof os.networkInterfaces>;
class TestServer extends EventEmitter {listening=false;maxConnections=0;maxHeadersCount=0;listen(port:number,host:string,ready:()=>void){attempts.push({port,address:host});queueMicrotask(()=>{if(failures-->0)this.emit('error',Object.assign(Error('synthetic bind failure'),{code:errorCode}));else{this.listening=true;ready()}});return this}closeAllConnections(){}close(done?:()=>void){this.listening=false;done?.();return this}}
beforeEach(async()=>{root=await fs.mkdtemp(path.join(os.tmpdir(),'pitik-network-test-'));attempts=[];failures=0;errorCode='EADDRINUSE';interfaces={'Wi-Fi':[{address,family:'IPv4',internal:false,cidr:address+'/24',mac:'00:00:00:00:00:00',netmask:'255.255.255.0'}]};vi.spyOn(os,'networkInterfaces').mockImplementation(()=>interfaces);vi.spyOn(http,'createServer').mockImplementation((()=>new TestServer()) as unknown as typeof http.createServer);service=new DeliveryService(path.join(root,'deliveries'),path.resolve('mobile'),config);await service.initialize()});
afterEach(async()=>{await service.shutdown();vi.restoreAllMocks();await fs.rm(root,{recursive:true,force:true,maxRetries:3,retryDelay:30})});
it('requires explicit controlled-interface approval and never starts on enumeration or localhost',async()=>{expect(service.status().state).toBe('selection-required');expect(attempts).toHaveLength(0);await expect(service.start(address,false)).rejects.toThrow('Choose');await expect(service.start('127.0.0.1',true)).rejects.toThrow('Choose');await expect(service.start('0.0.0.0',true)).rejects.toThrow('Choose');expect(attempts).toHaveLength(0);interfaces={};expect(service.status().state).toBe('no-network')});
it('falls back within the configured port window and binds only the selected private address',async()=>{failures=2;const result=await service.start(address,true);expect(result.state).toBe('ready');expect(result.port).toBe(config.preferredPort+2);expect(attempts).toEqual([0,1,2].map(offset=>({port:config.preferredPort+offset,address})));expect(service.origin()).toBe('http://'+address+':'+(config.preferredPort+2));await service.start(address,true);expect(attempts).toHaveLength(3)});
it('reports exhausted ports and unrelated startup failure without affecting the customer session',async()=>{failures=config.portAttempts;await expect(service.start(address,true)).rejects.toThrow('ports are busy');expect(attempts).toHaveLength(config.portAttempts);expect(service.status().state).toBe('unavailable');attempts=[];failures=1;errorCode='EACCES';await expect(service.start(address,true)).rejects.toThrow('Connection unavailable');expect(attempts).toHaveLength(1)});
it('stops advertising an address immediately when that selected interface disappears',async()=>{await service.start(address,true);interfaces={};expect(service.status().state).toBe('network-changed');expect(()=>service.origin()).toThrow('Connection unavailable');await service.shutdown();expect(()=>service.origin()).toThrow()});
