import http from 'node:http';
import type {Socket} from 'node:net';
import type {DeliveryConfig,DeliveryNetwork} from '../../shared/delivery';
import {DeliveryRegistry} from './grants';
import {networkChoices} from './network';
import {createDeliveryHandler} from './http';
export class DeliveryService {
 readonly registry:DeliveryRegistry;private server:http.Server|undefined;private address='';private port=0;private state:DeliveryNetwork['state']='selection-required';private timer:ReturnType<typeof setInterval>|undefined;private storageReady=false;private checking=false;private lastNetwork=0;
 constructor(root:string,private mobileRoot:string,readonly config:DeliveryConfig){this.registry=new DeliveryRegistry(root,config)}
 async initialize(){try{await this.registry.initialize();this.storageReady=true}catch{this.state='unavailable';return}this.timer=setInterval(()=>{void this.maintain()},1000);this.timer.unref()}
 origin(){if(!this.server?.listening||!networkChoices().some(n=>n.address===this.address))throw Error('Connection unavailable. Choose a private network.');return `http://${this.address}:${this.port}`}
 status():DeliveryNetwork{const choices=networkChoices();return {state:!this.config.enabled?'disabled':this.server?.listening?(choices.some(n=>n.address===this.address)?'ready':'network-changed'):this.state==='network-changed'||this.state==='unavailable'?this.state:choices.length?'selection-required':'no-network',choices,...(this.address?{selected:this.address,port:this.port}:{}),wifiName:this.config.wifiName}}
 async start(address:string,controlled:boolean){if(!this.storageReady)throw Error('Sharing storage is unavailable. Save to computer instead.');if(!this.config.enabled)throw Error('QR sharing is unavailable. Save to computer instead.');if(!controlled||!networkChoices().some(n=>n.address===address))throw Error('Choose an available private network');if(this.server?.listening&&this.address===address)return this.status();await this.stop();this.address=address;
  for(let offset=0;offset<this.config.portAttempts;offset++){const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:8000,keepAliveTimeout:4000},createDeliveryHandler(this.registry,()=>`http://${address}:${this.config.preferredPort+offset}`,this.mobileRoot));server.maxConnections=48;server.maxHeadersCount=40;const clients=new Map<string,Set<Socket>>();server.on('connection',socket=>{const key=socket.remoteAddress??'';const active=clients.get(key)??new Set<Socket>();if(active.size>=8){socket.destroy();return}active.add(socket);clients.set(key,active);socket.once('close',()=>{active.delete(socket);if(!active.size)clients.delete(key)})});
   try{const port=this.config.preferredPort+offset;await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(port,address,()=>resolve())});server.removeAllListeners('error');server.on('error',()=>{this.state='unavailable';void this.stop()});this.server=server;this.port=port;this.state='ready';return this.status()}catch(e){server.close();if((e as NodeJS.ErrnoException).code!=='EADDRINUSE'){this.state='unavailable';throw Error('Connection unavailable. Check this private network or save to computer.',{cause:e})}}}
  this.state='unavailable';throw Error('The sharing ports are busy. Try again or save to computer.');
 }
 private async maintain(){if(this.checking)return;this.checking=true;try{await this.registry.sweep();if(Date.now()-this.lastNetwork>=5000){this.lastNetwork=Date.now();if(this.server&&!networkChoices().some(n=>n.address===this.address)){this.state='network-changed';await this.stop()}}}catch{this.state='unavailable';await this.stop().catch(()=>{})}finally{this.checking=false}}
 async stop(){const server=this.server;this.server=undefined;await this.registry.revokeAll();if(server){server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()))}await this.registry.sweep()}
 async shutdown(){if(this.timer)clearInterval(this.timer);await this.stop()}
}
