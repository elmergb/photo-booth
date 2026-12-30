// Original procedural effects, never routed into the video-only MediaStream.
export class CameraSounds {
 enabled=true;private context:AudioContext|undefined;private active:OscillatorNode|undefined;
 async unlock(){try{this.context??=new AudioContext();await this.context.resume()}catch{/* Audio restrictions must never prevent a photo. */}}
 play(shutter=false){if(!this.enabled||!this.context||this.context.state!=='running')return;this.stop();const ctx=this.context;const oscillator=ctx.createOscillator();const gain=ctx.createGain();oscillator.type=shutter?'triangle':'sine';oscillator.frequency.setValueAtTime(shutter?1500:880,ctx.currentTime);if(shutter)oscillator.frequency.exponentialRampToValueAtTime(100,ctx.currentTime+.09);gain.gain.setValueAtTime(.07,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.1);oscillator.connect(gain).connect(ctx.destination);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();if(this.active===oscillator)this.active=undefined};oscillator.start();oscillator.stop(ctx.currentTime+.11);this.active=oscillator;}
 stop(){try{this.active?.stop()}catch{/* Already ended. */}this.active=undefined;}
 async close(){this.stop();await this.context?.close();this.context=undefined;}
}
