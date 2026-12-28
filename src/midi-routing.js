// Web MIDI routing is intentionally separate from Web Audio and offline WAV.
export const PERFORMANCE_CHANNELS=[1,2,3,4,10,5,6,7,8,0];
export const PERFORMANCE_ACTIONS=[['off','Off'],['start','Start / Stop'],['fill','Fill'],['regSeqNext','Registration next'],['regSeqPrev','Registration previous'],['acmp','Accompaniment toggle']];
export const defaultMidiPrefs=()=>({inputChannel:0,inputTranspose:0,sustainCC:64,controlCC:80,controlAction:'off',modulationCC:1,pressureMode:'off',channels:[...PERFORMANCE_CHANNELS],clock:false});
const integer=(n,min,max,def)=>Number.isInteger(n)&&n>=min&&n<=max?n:def;
export function normalizeMidiPrefs(raw){
 const d=defaultMidiPrefs();if(!raw||typeof raw!=='object')return d;
 return {inputChannel:integer(raw.inputChannel,0,16,0),inputTranspose:integer(raw.inputTranspose,-12,12,0),sustainCC:integer(raw.sustainCC,0,119,64),controlCC:integer(raw.controlCC,0,119,80),controlAction:PERFORMANCE_ACTIONS.some(([id])=>id===raw.controlAction)?raw.controlAction:'off',modulationCC:integer(raw.modulationCC,-1,119,1),pressureMode:['off','channel','poly','both'].includes(raw.pressureMode)?raw.pressureMode:'off',channels:d.channels.map((v,i)=>integer(raw.channels?.[i],0,16,v)),clock:raw.clock===true};
}
export const performanceChannel=(prefs,part)=>normalizeMidiPrefs(prefs).channels[part]||0;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function decodeMidi(data,prefs=defaultMidiPrefs()){
 if(!data||data.length<2||!Number.isInteger(data[0]))return null;
 const [status,a,b]=data,cmd=status&0xf0,channel=(status&15)+1;
 if(!Number.isInteger(a)||a<0||a>127)return null;
 const allowed=!prefs.inputChannel||prefs.inputChannel===channel;
 if(cmd===0xd0)return allowed&&['channel','both'].includes(prefs.pressureMode)?{kind:'channelPressure',channel,value:a/127}:null;
 if(data.length<3||!Number.isInteger(b)||b<0||b>127)return null;
 if(cmd===0x80||(cmd===0x90&&b===0))return {kind:'off',channel,rawNote:a,allowed};
 if(!allowed)return null;
 if(cmd===0x90)return {kind:'on',channel,rawNote:a,note:clamp(a+prefs.inputTranspose,0,127),velocity:b/127};
 if(cmd===0xa0&&['poly','both'].includes(prefs.pressureMode))return {kind:'polyPressure',channel,rawNote:a,value:b/127};
 if(cmd===0xb0){if(a===prefs.sustainCC)return {kind:'sustain',channel,on:b>=64};if(a===120||a===123)return {kind:'panic',channel};if(prefs.controlAction&&prefs.controlAction!=='off'&&a===prefs.controlCC)return {kind:'control',channel,cc:a,on:b>=64,action:prefs.controlAction};if(a===prefs.modulationCC)return {kind:'modulation',channel,cc:a,value:b/127}}
 if(cmd===0xe0)return {kind:'bend',channel,value:clamp((a+b*128-8192)/8192*2,-2,2)};
 return null;
}
// Rising edge only. Repeated values from held footswitches never retrigger.
export class MidiControlLatch{
 constructor(){this.held=new Set()}
 receive(port,channel,cc,on){const key=JSON.stringify([port,channel,cc]);if(!on){this.held.delete(key);return false}if(this.held.has(key))return false;this.held.add(key);return true}
 clear(port,channel){for(const key of this.held){const [p,c]=JSON.parse(key);if((port==null||p===port)&&(channel==null||c===channel))this.held.delete(key)}}
}
export class MidiRouter{
 constructor({now=()=>performance.now(),setTimer=(fn,ms)=>setTimeout(fn,ms),clearTimer=id=>clearTimeout(id),onError=()=>{}}={}){
  this.now=now;this.setTimer=setTimer;this.clearTimer=clearTimer;this.onError=onError;this.port=null;this.enabled=false;this.notes=new Map();this.counts=new Map();this.used=new Set();this.timers=new Map();this.clock=null;
 }
 enable(port){
  if(!port||typeof port.send!=='function'||port.state==='disconnected')return false;
  this.disable();this.port=port;this.enabled=true;return true;
 }
 send(bytes){
  if(!this.enabled||!this.port)return false;
  if(this.port.state==='disconnected'){this.fail(Error('MIDI output disconnected'));return false}
  try{this.port.send(bytes);return true}catch(e){this.fail(e);return false}
 }
 fail(e){
  const port=this.port,channels=[...this.used];this.enabled=false;this.clearPending();this.notes.clear();this.counts.clear();this.used.clear();this.port=null;
  if(port?.state!=='disconnected')for(const channel of channels)for(const cc of [64,123,120])try{port.send([0xb0|(channel-1),cc,0])}catch{}
  this.onError(e);
 }
 clearPending(){for(const id of this.timers.keys())this.clearTimer(id);this.timers.clear();this.clock=null}
 after(at,group,fn){
  if(!this.enabled)return null;
  const wait=at-this.now();if(wait<=1){fn();return null}
  let id;id=this.setTimer(()=>{this.timers.delete(id);if(this.enabled)fn()},Math.min(2147483647,wait));this.timers.set(id,group);return id;
 }
 noteOn(id,channel,note,velocity,group='keyboard'){
  if(!this.enabled||!Number.isInteger(channel)||channel<1||channel>16||!Number.isInteger(note)||note<0||note>127||!Number.isFinite(velocity)||velocity<=0)return false;
  if(this.notes.has(id))this.noteOff(id);
  const key=channel+':'+note,count=this.counts.get(key)||0;
  if(count===0&&!this.send([0x90|(channel-1),note,clamp(Math.round(velocity*127),1,127)]))return false;
  this.used.add(channel);this.counts.set(key,count+1);this.notes.set(id,{channel,note,key,group});return true;
 }
 noteOff(id){
  const n=this.notes.get(id);if(!n)return false;this.notes.delete(id);
  const count=(this.counts.get(n.key)||1)-1;
  if(count>0){this.counts.set(n.key,count);return true}
  this.counts.delete(n.key);return this.send([0x80|(n.channel-1),n.note,0]);
 }
 duration(channel,note,velocity,at,duration,group='arranger'){
  if(!this.enabled||!Number.isInteger(channel)||channel<1||channel>16||!Number.isFinite(at)||!Number.isFinite(duration)||duration<=0)return;
  const id=Symbol();
  this.after(at,group,()=>{if(this.now()>at+duration*1000)return;if(this.noteOn(id,channel,note,velocity,group))this.after(at+duration*1000,group,()=>this.noteOff(id))});
 }
 sustain(channels,on){
  for(const channel of new Set(channels))if(Number.isInteger(channel)&&channel>=1&&channel<=16){if(this.send([0xb0|(channel-1),64,on?127:0]))this.used.add(channel)}
 }
 bend(channels,value){
  if(!Number.isFinite(value))return;
  const v=clamp(Math.round(8192+value/2*8192),0,16383);
  for(const channel of new Set(channels))if(Number.isInteger(channel)&&channel>=1&&channel<=16){if(this.send([0xe0|(channel-1),v&127,(v>>7)&127]))this.used.add(channel)}
 }
 stopGroup(group){
  for(const [id,g] of [...this.timers])if(g===group){this.clearTimer(id);this.timers.delete(id)}
  for(const [id,n] of [...this.notes])if(n.group===group)this.noteOff(id);
 }
 startClock(at,tempo){
  if(!this.enabled||this.clock)return false;
  const clock={started:false,next:Math.max(this.now(),at),tempo};this.clock=clock;
  const pulse=()=>{
   if(this.clock!==clock||!this.enabled)return;
   if(!clock.started){if(!this.send([0xfa]))return;clock.started=true}
   if(!this.send([0xf8]))return;
   const bpm=clamp(Number(clock.tempo())||120,20,300),interval=60000/(bpm*24);
   clock.next+=interval;if(clock.next<this.now()-interval)clock.next=this.now()+interval;
   this.after(clock.next,'clock',pulse)
  };
  this.after(clock.next,'clock',pulse);return true;
 }
 stopClock(){
  const c=this.clock;this.clock=null;this.stopGroup('clock');if(c?.started)this.send([0xfc]);
 }
 panic(){
  this.stopClock();this.clearPending();
  for(const id of [...this.notes.keys()])this.noteOff(id);
  for(const ch of [...this.used]){this.send([0xb0|(ch-1),64,0]);this.send([0xb0|(ch-1),123,0]);this.send([0xb0|(ch-1),120,0])}
  this.notes.clear();this.counts.clear();this.used.clear();
 }
 disable(){if(this.enabled)this.panic();else this.clearPending();this.enabled=false;this.port=null}
}
