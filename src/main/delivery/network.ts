import os from 'node:os';
import {isIPv4} from 'node:net';
import type {NetworkChoice} from '../../shared/delivery';
export function privateIPv4(address:string){if(!isIPv4(address))return false;const [a,b]=address.split('.').map(Number);return a===10||(a===172&&b!==undefined&&b>=16&&b<=31)||(a===192&&b===168)}
export function networkChoices(interfaces:NodeJS.Dict<os.NetworkInterfaceInfo[]>=os.networkInterfaces()):NetworkChoice[]{const out:NetworkChoice[]=[];for(const [name,entries] of Object.entries(interfaces))for(const nic of entries??[]){if(nic.family!=='IPv4'||nic.internal||!privateIPv4(nic.address)||out.some(n=>n.address===nic.address))continue;out.push({name,address:nic.address,virtual:/(docker|wsl|veth|virtual|vmware|vbox|hyper.v|vpn|wireguard|tailscale|zerotier|hamachi|^tun|^tap|loopback)/i.test(name)})}return out.sort((a,b)=>Number(a.virtual)-Number(b.virtual)||a.name.localeCompare(b.name))}
