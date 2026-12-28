// MIDI real-time input at 24 pulses per quarter note. The source is chosen
// outside this class; no MIDI transmission or device acquisition occurs here.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const MIDI_CLOCK={pulse:0xf8,start:0xfa,continue:0xfb,stop:0xfc};
export class MidiClockFollower {
 constructor({tempo=()=>120,swing=()=>.5,onStart=()=>{},onStop=()=>{},onStep=()=>true,onStatus=()=>{}}={}){
  Object.assign(this,{tempo,swing,onStart,onStop,onStep,onStatus});this.reset();
 }
 reset(){this.enabled=false;this.running=false;this.status='off';this.last=null;this.startedAt=null;this.phase=null;this.interval=null;this.samples=[];this.pulse=-1;this.target=0;this.step=0}
 enable(){this.reset();this.enabled=true;this.publish('waiting')}
 disable(){if(this.enabled)this.halt('off',true);this.reset();this.publish('off')}
 publish(status=this.status){this.status=status;this.onStatus(this.snapshot())}
 get bpm(){return this.interval?60000/(24*this.interval):null}
 get locked(){return this.samples.length>=5}
 snapshot(){return {enabled:this.enabled,running:this.running,status:this.status,bpm:this.bpm,locked:this.locked}}
 timeout(){return clamp((this.interval||60000/(24*clamp(this.tempo(),20,300)))*12,400,1600)}
 check(now){const reference=this.last??(this.running?this.startedAt:null);if(!this.enabled||reference===null||now-reference<=this.timeout())return false;
  this.last=null;this.phase=null;this.samples=[];this.interval=null;this.halt('lost',true);return true}
 halt(reason='stopped',force=false){const was=this.running;this.running=false;if(was||force)this.onStop(reason);this.publish(reason)}
 // Manual stop and natural ending do not resume until a fresh transport message.
 stop(reason='stopped'){if(this.enabled)this.halt(reason)}
 resetPosition(){this.pulse=-1;this.target=0;this.step=0}
 receive(status,stamp,now=stamp){
  if(!this.enabled||!Number.isFinite(stamp)||!Number.isFinite(now))return false;
  // Ignore stale/batched transport on resumption of a suspended browser.
  if(stamp<now-250||stamp>now+50)return false;
  if(status===MIDI_CLOCK.stop){this.halt('stopped',true);return true}
  if(status===MIDI_CLOCK.start||status===MIDI_CLOCK.continue){
   this.check(stamp);
   if(this.running)this.halt('stopped');
   const fresh=status===MIDI_CLOCK.start||this.pulse<0;if(fresh){this.pulse=-1;this.target=0;this.step=0}
   this.startedAt=stamp;this.running=true;if(this.onStart(fresh)===false){this.running=false;this.publish('lost');return true}this.publish('running');return true;
  }
  if(status!==MIDI_CLOCK.pulse)return false;
  if(this.last!==null&&stamp<=this.last)return false;
  this.check(stamp);
  const dt=this.last===null?null:stamp-this.last;
  if(dt!==null&&dt>=5&&dt<=130){
   this.samples.push(dt);if(this.samples.length>7)this.samples.shift();
   const sorted=[...this.samples].sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length/2)];
   this.interval=this.interval===null?median:this.interval*.72+median*.28;
  }
  const interval=this.interval||60000/(24*clamp(this.tempo(),20,300));
  // A softly corrected clock phase avoids injecting raw timestamp jitter into audio.
  this.phase=this.phase===null?stamp:this.phase+interval;
  this.phase+=clamp((stamp-this.phase)*.4,-interval*.75,interval*.75);
  this.phase=clamp(this.phase,stamp-interval*.5,stamp+interval*.5);
  this.last=stamp;
  if(this.running){
   this.pulse++;
   // One six-clock sixteenth, with fractional pulse targets for swung steps.
   if(this.target<this.pulse+1-1e-7){
    const at=this.phase+Math.max(0,this.target-this.pulse)*interval;
    const ok=this.onStep(at,clamp(60000/(24*interval),20,300),this.step);
    if(ok===false){this.running=false;this.resetPosition();this.publish('stopped');return true}
    const sw=clamp(Number(this.swing())||.5,.5,.75);
    this.target+=12*(this.step%2===0?sw:1-sw);this.step++;
   }
  }
  this.publish(this.running?'running':this.status==='lost'?'waiting':this.status==='stopped'?'stopped':this.locked?'locked':'waiting');return true;
 }
}
