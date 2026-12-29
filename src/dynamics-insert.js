// Real Web Audio compression with a direct non-compressed bypass path.
// Compressor nodes are allocated only for opt-in channels, preserving old
// sound and avoiding the compressor's lookahead latency when bypassed.
export const COMPRESSOR_PARAMS={
 threshold:[-60,0,1,'Threshold (dB)'],ratio:[1,20,.5,'Ratio'],attack:[.001,.5,.001,'Attack (s)'],release:[.02,1,.01,'Release (s)'],knee:[0,40,1,'Knee (dB)'],makeup:[0,12,.5,'Makeup (dB)']
};
export const MASTER_EQ_PARAMS={low:[-12,12,.5,'Low shelf (dB)'],mid:[-12,12,.5,'Mid EQ (dB)'],high:[-12,12,.5,'High shelf (dB)']};
const bounded=(v,def,[min,max])=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):def;
export const defaultCompressor=()=>({enabled:false,threshold:-24,ratio:4,attack:.008,release:.15,knee:8,makeup:0});
export function resolveCompressor(raw){const d=defaultCompressor(),out={enabled:raw?.enabled===true};for(const [k,range] of Object.entries(COMPRESSOR_PARAMS))out[k]=bounded(raw?.[k],d[k],range);return out}
export const defaultMasterFX=()=>({eq:{low:0,mid:0,high:0},compressor:defaultCompressor()});
export function resolveMasterFX(raw){return {eq:Object.fromEntries(Object.entries(MASTER_EQ_PARAMS).map(([k,range])=>[k,bounded(raw?.eq?.[k],0,range)])),compressor:resolveCompressor(raw?.compressor)}}
export function createThreeBandEQ(ctx,input){const low=ctx.createBiquadFilter(),mid=ctx.createBiquadFilter(),high=ctx.createBiquadFilter();low.type='lowshelf';low.frequency.value=180;mid.type='peaking';mid.frequency.value=1000;mid.Q.value=.85;high.type='highshelf';high.frequency.value=4200;input.connect(low).connect(mid).connect(high);return {low,mid,high}}
function setParam(param,value,t,immediate=false,time=.02){if(immediate){param.cancelScheduledValues(t);param.setValueAtTime(value,t)}else param.setTargetAtTime(value,t,time)}
// Web Audio legacy compressors add automatic makeup gain, even when the user
// requested zero makeup. Modern engines can disable it natively. For legacy
// engines, estimate the inverse from the full-scale compression curve and
// the specification's 0.6-power automatic makeup rule. The smooth knee
// approximation has unity slope at threshold and matches the ratio at its end.
export function automaticMakeupCompensation(raw){
 const p=resolveCompressor(raw),threshold=10**(p.threshold/20),slope=1/p.ratio;
 if(p.ratio===1||threshold>=1)return 1;
 if(p.knee===0)return 10**((p.threshold*(1-slope))*.6/20);
 const end=10**((p.threshold+p.knee)/20),width=end-threshold;
 const curve=(x,q)=>{const u=(x-threshold)/width*q;return threshold+(x-threshold)*(u===0?1:-Math.expm1(-u)/u)};
 let low=0,high=64;
 for(let i=0;i<36;i++){const q=(low+high)/2,derivative=end*Math.exp(-q)/curve(end,q);if(derivative>slope)low=q;else high=q}
 const q=(low+high)/2,full=1<=end?curve(1,q):curve(end,q)*(1/end)**slope;
 return Math.max(.001,Math.min(1,full**.6))
}
export class DynamicsInsert{
 constructor(ctx,input,output,{mono=false,setTimer=(f,ms)=>setTimeout(f,ms),clearTimer=id=>clearTimeout(id)}={}){Object.assign(this,{ctx,input,output,mono,setTimer,clearTimer});this.dry=ctx.createGain();this.dry.gain.value=1;input.connect(this.dry).connect(output);this.node=null;this.wet=null;this.connected=false;this.disconnectTimer=null;this.nativeMakeupControl=false;this.prefs=defaultCompressor();this.signature=''}
 connectWet(){if(this.connected)return;this.input.connect(this.node);this.wet.connect(this.output);this.connected=true}
 disconnectWet(){if(!this.connected)return;try{this.input.disconnect(this.node);this.wet.disconnect(this.output)}catch{}this.connected=false}
 update(raw,immediate=false){const p=resolveCompressor(raw),signature=JSON.stringify(p);if(signature===this.signature&&!immediate)return;this.signature=signature;this.prefs=p;const t=this.ctx.currentTime;
  if(!this.node&&!p.enabled)return;
  const fresh=!this.node;if(fresh){this.node=this.ctx.createDynamicsCompressor();this.wet=this.ctx.createGain();this.wet.gain.value=0;
   // Performance channels carry mono oscillators or mono drum PCM before
   // their StereoPanner. Keep the processed path mono so a silent stereo
   // branch cannot change the panner's gain convention.
   if(this.mono){this.node.channelCount=1;this.node.channelCountMode='explicit';this.wet.channelCount=1;this.wet.channelCountMode='explicit'}
   this.node.connect(this.wet);
   if('automaticMakeupGain' in this.node&&this.node.makeupGain){try{this.node.automaticMakeupGain=false;this.node.makeupGain.value=0;this.nativeMakeupControl=this.node.automaticMakeupGain===false}catch{}}
  }
  if(this.disconnectTimer!==null){this.clearTimer(this.disconnectTimer);this.disconnectTimer=null}
  if(p.enabled)this.connectWet();
  for(const k of ['threshold','ratio','attack','release','knee'])setParam(this.node[k],p[k],t,immediate||fresh);
  const compensation=this.nativeMakeupControl?1:automaticMakeupCompensation(p);
  setParam(this.dry.gain,p.enabled?0:1,t,immediate,.005);setParam(this.wet.gain,p.enabled?10**(p.makeup/20)*compensation:0,t,immediate,.005);
  if(!p.enabled){if(immediate)this.disconnectWet();else this.disconnectTimer=this.setTimer(()=>{this.disconnectTimer=null;if(!this.prefs.enabled)this.disconnectWet()},40)}
 }
 get reduction(){return this.prefs.enabled&&this.node?Number(this.node.reduction)||0:0}
}
export function createMasterBus(ctx,target){const input=ctx.createGain(),eq=createThreeBandEQ(ctx,input),insert=new DynamicsInsert(ctx,eq.high,target);return {input,eq,insert}}
export function updateMasterBus(bus,raw,t,immediate=false){const p=resolveMasterFX(raw);for(const k of Object.keys(MASTER_EQ_PARAMS))setParam(bus.eq[k].gain,p.eq[k],t,immediate);bus.insert.update(p.compressor,immediate)}

// Bounded mono modulated-delay insert; dry remains a direct zero-lookahead
// path. No feedback or OEM signal/impulse assets. Wet nodes exist only while
// enabled (or during the brief smooth bypass transition).
export const MOD_INSERT_MODES=[['off','Bypass'],['chorus','Chorus'],['flanger','Flanger']];
export const MOD_INSERT_PARAMS={rate:[.1,5,.1,'Modulation rate (Hz)'],depth:[0,1,.05,'Modulation depth'],mix:[0,1,.05,'Wet mix']};
export const defaultModInsert=()=>({mode:'off',rate:1,depth:.5,mix:.4});
export function resolveModInsert(raw){const d=defaultModInsert(),out={mode:MOD_INSERT_MODES.some(([k])=>k===raw?.mode)?raw.mode:d.mode};for(const [k,range] of Object.entries(MOD_INSERT_PARAMS))out[k]=bounded(raw?.[k],d[k],range);return out}
export function modDelayParameters(raw){const p=resolveModInsert(raw);return {base:p.mode==='flanger'?.005:.018,depth:(p.mode==='flanger'?.004:.006)*p.depth}}
export class ModulationInsert{
 constructor(ctx,input,output,{setTimer=(f,ms)=>setTimeout(f,ms),clearTimer=id=>clearTimeout(id)}={}){Object.assign(this,{ctx,input,output,setTimer,clearTimer});this.dry=ctx.createGain();this.dry.channelCount=1;this.dry.channelCountMode='explicit';this.dry.gain.value=1;input.connect(this.dry).connect(output);this.wet=null;this.timer=null;this.prefs=defaultModInsert();this.signature=''}
 createWet(){const c=this.ctx,delay=c.createDelay(.04),lfo=c.createOscillator(),depth=c.createGain(),wet=c.createGain();delay.channelCount=1;delay.channelCountMode='explicit';wet.channelCount=1;wet.channelCountMode='explicit';wet.gain.value=0;lfo.type='sine';lfo.connect(depth).connect(delay.delayTime);this.input.connect(delay).connect(wet).connect(this.output);lfo.start(c.currentTime);this.wet={delay,lfo,depth,wet}}
 disconnectWet(){if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}if(!this.wet)return;const {delay,lfo,depth,wet}=this.wet;this.wet=null;try{this.input.disconnect(delay)}catch{}for(const n of [delay,lfo,depth,wet])try{n.disconnect()}catch{}try{lfo.stop()}catch{}}
 update(raw,immediate=false){const p=resolveModInsert(raw),sig=JSON.stringify(p);if(sig===this.signature&&!immediate)return;this.signature=sig;this.prefs=p;const t=this.ctx.currentTime,active=p.mode!=='off'&&p.mix>0;
  if(!active){setParam(this.dry.gain,1,t,immediate,.005);if(this.wet){setParam(this.wet.wet.gain,0,t,immediate,.005);if(immediate)this.disconnectWet();else if(this.timer===null)this.timer=this.setTimer(()=>{this.timer=null;if(this.prefs.mode==='off'||this.prefs.mix===0)this.disconnectWet()},45)}return}
  if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}const fresh=!this.wet;if(fresh)this.createWet();const a=modDelayParameters(p),w=this.wet;setParam(w.delay.delayTime,a.base,t,immediate||fresh);setParam(w.depth.gain,a.depth,t,immediate||fresh);setParam(w.lfo.frequency,p.rate,t,immediate||fresh);setParam(this.dry.gain,1-p.mix,t,immediate,.005);setParam(w.wet.gain,p.mix,t,immediate,.005);
 }
 clearTail(){this.disconnectWet();this.signature='';this.update(this.prefs,true)}
}
