import {defaultVocalFX,normalizeVocalFX} from './vocal-fx-dsp.js?v=65';
// Local Web Audio vocal processing. Permission and route activation are
// deliberately session-only and never represented in project preferences.
export const defaultVocalPrefs=()=>({gain:.8,mute:false,highpass:90,low:0,mid:0,high:0,compressor:true,threshold:-20,ratio:3,gate:false,gateThreshold:-48,reverbSend:0,delaySend:0,...defaultVocalFX()});
export const VOCAL_PARAMETERS={
 gain:['Input gain',0,2,.05],highpass:['High-pass (Hz)',25,300,5],low:['Low EQ (dB)',-12,12,.5],mid:['Mid EQ (dB)',-12,12,.5],high:['High EQ (dB)',-12,12,.5],threshold:['Compressor threshold (dB)',-50,0,1],ratio:['Compressor ratio',1,12,.5],gateThreshold:['Gate threshold (dB)',-80,-20,1],reverbSend:['Vocal reverb',0,1,.05],delaySend:['Vocal delay',0,1,.05],fxMix:['Harmony / vocoder wet mix',0,1,.05],
};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function normalizeVocalPrefs(raw){
 const d=defaultVocalPrefs();if(!raw||typeof raw!=='object')return d;
 for(const [k,[,min,max]] of Object.entries(VOCAL_PARAMETERS))if(typeof raw[k]==='number'&&Number.isFinite(raw[k]))d[k]=clamp(raw[k],min,max);
 for(const k of ['mute','compressor','gate'])if(typeof raw[k]==='boolean')d[k]=raw[k];return {...d,...normalizeVocalFX(raw)};
}
export function rmsDb(samples){
 if(!samples?.length)return -100;let sum=0,n=0;
 for(const value of samples)if(Number.isFinite(value)){sum+=value*value;n++}
 return clamp(20*Math.log10(Math.max(.00001,Math.sqrt(sum/Math.max(1,n)))),-100,20);
}
export function gateDecision(level,threshold,wasOpen,lastAbove,now,enabled=true){
 if(!enabled)return {open:true,lastAbove:now};
 // Hysteresis plus a short hold avoids clipping trailing syllables.
 if(level>=threshold)return {open:true,lastAbove:now};
 if(wasOpen&&(level>=threshold-4||now-lastAbove<140))return {open:true,lastAbove};
 return {open:false,lastAbove};
}
export function stopStream(stream){for(const track of stream?.getTracks?.()||[])try{track.stop()}catch{}}
const loadedModules=new WeakMap();
function loadVocalWorklet(ctx){
 if(!ctx.audioWorklet?.addModule||typeof AudioWorkletNode!=='function')return Promise.reject(Error('AudioWorklet unavailable'));
 if(!loadedModules.has(ctx)){const loading=Promise.resolve().then(()=>ctx.audioWorklet.addModule(new URL('./vocal-fx-worklet.js?v=65',import.meta.url))).catch(e=>{loadedModules.delete(ctx);throw e});loadedModules.set(ctx,loading)}
 return loadedModules.get(ctx)
}
export class VocalChannel{
 constructor({ctx,monitorTarget,recordTarget,prefs,onLevel=()=>{},onEnded=()=>{},onEffectStatus=()=>{},setTimer=(fn,ms)=>setInterval(fn,ms),clearTimer=id=>clearInterval(id),now=()=>performance.now()}){
  this.ctx=ctx;this.monitorTarget=monitorTarget;this.recordTarget=recordTarget;this.prefs=normalizeVocalPrefs(prefs);this.onLevel=onLevel;this.onEnded=onEnded;this.onEffectStatus=onEffectStatus;this.effectStatus='dry';this.effectGeneration=0;this.effectNode=null;this.effectSignature='';this.setTimer=setTimer;this.clearTimer=clearTimer;this.now=now;this.stream=null;this.nodes=[];this.monitor=false;this.masterLevel=1;this.recordArmed=false;this.recording=false;this.level=-100;this.gateOpen=true;this.lastAbove=-Infinity;this.timer=null;this.endedHandlers=[];
 }
 node(method){const n=this.ctx[method]();this.nodes.push(n);return n}
 connect(stream){
  if(this.stream)throw Error('Microphone already connected');
  if(!stream?.getAudioTracks?.().some(t=>t.readyState!=='ended'))throw Error('Microphone has no audio track');
  this.stream=stream;const c=this.ctx;
  try{
   const source=c.createMediaStreamSource(stream);this.nodes.push(source);this.input=this.node('createGain');this.highpass=this.node('createBiquadFilter');this.low=this.node('createBiquadFilter');this.mid=this.node('createBiquadFilter');this.high=this.node('createBiquadFilter');this.comp=this.node('createDynamicsCompressor');this.gateGain=this.node('createGain');this.analyser=this.node('createAnalyser');
   this.highpass.type='highpass';this.highpass.Q.value=.707;this.low.type='lowshelf';this.low.frequency.value=180;this.mid.type='peaking';this.mid.frequency.value=1300;this.mid.Q.value=.85;this.high.type='highshelf';this.high.frequency.value=4500;
   this.comp.knee.value=12;this.comp.attack.value=.008;this.comp.release.value=.14;this.analyser.fftSize=2048;this.samples=new Float32Array(this.analyser.fftSize);
   this.reverb=this.node('createConvolver');const length=Math.floor(c.sampleRate*1.25),impulse=c.createBuffer(2,length,c.sampleRate);let seed=196613;
   for(let channel=0;channel<2;channel++){const a=impulse.getChannelData(channel);for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=(seed/2147483648-1)*Math.pow(1-i/length,3)*.35}}
   this.reverb.buffer=impulse;this.reverbSend=this.node('createGain');this.delay=c.createDelay(1);this.nodes.push(this.delay);this.delay.delayTime.value=.28;this.feedback=this.node('createGain');this.feedback.gain.value=.22;this.delaySend=this.node('createGain');this.sum=this.node('createGain');this.muteGain=this.node('createGain');this.limit=this.node('createDynamicsCompressor');this.limit.threshold.value=-6;this.limit.knee.value=0;this.limit.ratio.value=16;this.limit.attack.value=.003;this.limit.release.value=.08;
   this.monitorGain=this.node('createGain');this.recordGain=this.node('createGain');this.monitorGain.gain.value=0;this.recordGain.gain.value=0;
   // Meter is pre gate/mute so a singer can set input level while inaudible.
   source.connect(this.input).connect(this.highpass).connect(this.low).connect(this.mid).connect(this.high);
   this.high.connect(this.analyser);this.high.connect(this.comp).connect(this.gateGain);
   this.dryEffectGain=this.node('createGain');this.wetEffectGain=this.node('createGain');this.effectMix=this.node('createGain');this.dryEffectGain.gain.value=1;this.wetEffectGain.gain.value=0;this.gateGain.connect(this.dryEffectGain).connect(this.effectMix);this.wetEffectGain.connect(this.effectMix);this.effectMix.connect(this.sum);this.effectMix.connect(this.reverbSend).connect(this.reverb).connect(this.sum);this.effectMix.connect(this.delaySend).connect(this.delay).connect(this.sum);this.delay.connect(this.feedback).connect(this.delay);
   this.sum.connect(this.muteGain).connect(this.limit);this.limit.connect(this.monitorGain);this.limit.connect(this.recordGain);
   if(this.monitorTarget)this.monitorGain.connect(this.monitorTarget);
   if(this.recordTarget)this.recordGain.connect(this.recordTarget);
   this.gateOpen=!this.prefs.gate;this.gateGain.gain.value=this.gateOpen?1:0;
   this.setPrefs(this.prefs,true);
   for(const track of stream.getAudioTracks()){const cb=()=>{if(this.stream===stream)this.onEnded()};track.addEventListener?.('ended',cb);this.endedHandlers.push([track,cb])}
   this.timer=this.setTimer(()=>this.tick(),50);this.tick();return this;
  }catch(e){this.stop();throw e}
 }
 param(p,value,immediate=false){const t=this.ctx.currentTime;if(immediate){p.cancelScheduledValues?.(t);p.setValueAtTime(value,t)}else p.setTargetAtTime(value,t,.025)}
 setPrefs(raw,immediate=false){
  const priorMode=this.prefs.fxMode;this.prefs=normalizeVocalPrefs(raw);if(!this.stream||!this.input)return;if(priorMode!==this.prefs.fxMode&&this.effectStatus==='unavailable')this.effectStatus='dry';
  const p=this.prefs;this.param(this.input.gain,p.gain,immediate);this.param(this.highpass.frequency,p.highpass,immediate);this.param(this.low.gain,p.low,immediate);this.param(this.mid.gain,p.mid,immediate);this.param(this.high.gain,p.high,immediate);
  this.param(this.comp.threshold,p.compressor?p.threshold:0,immediate);this.param(this.comp.ratio,p.compressor?p.ratio:1,immediate);this.param(this.reverbSend.gain,p.reverbSend*.5,immediate);this.param(this.delaySend.gain,p.delaySend*.45,immediate);this.param(this.muteGain.gain,p.mute?0:.65,immediate||p.mute);
  if(!p.gate){this.gateOpen=true;this.param(this.gateGain.gain,1,immediate)}else if(immediate){this.gateOpen=false;this.param(this.gateGain.gain,0,true)}
  this.syncEffect(immediate);this.routes();
 }
 setEffectStatus(status){if(this.effectStatus!==status){this.effectStatus=status;this.onEffectStatus(status)}}
 effectGains(wet,immediate=false){if(!this.dryEffectGain)return;this.param(this.dryEffectGain.gain,1-wet,immediate);this.param(this.wetEffectGain.gain,wet,immediate)}
 disposeEffect(){this.effectGeneration++;const n=this.effectNode;this.effectNode=null;this.effectSignature='';if(n){try{this.gateGain.disconnect(n)}catch{}try{let timeout;const close=()=>{clearTimeout(timeout);try{n.port.close()}catch{}};n.port.onmessage=e=>{if(e.data?.type==='disposed')close()};timeout=setTimeout(close,200);n.port.postMessage({type:'dispose'})}catch{}try{n.disconnect()}catch{}n.onprocessorerror=null}}
 syncEffect(immediate=false){
  if(!this.stream||!this.dryEffectGain)return;
  const p=this.prefs;
  if(p.fxMode==='dry'){if(this.effectNode||this.effectStatus!=='dry')this.disposeEffect();this.effectGains(0,immediate);this.setEffectStatus('dry');return}
  if(this.effectNode){const fx=normalizeVocalFX(p),signature=JSON.stringify(fx);if(signature!==this.effectSignature){this.effectSignature=signature;try{this.effectNode.port.postMessage({type:'prefs',prefs:fx})}catch{this.disposeEffect();this.effectGains(0,true);this.setEffectStatus('unavailable');return}}this.effectGains(p.fxMix,immediate);this.setEffectStatus('active');return}
  this.effectGains(0,immediate);
  if(this.effectStatus==='loading'||this.effectStatus==='unavailable')return;
  const token=++this.effectGeneration,stream=this.stream;this.setEffectStatus('loading');
  void loadVocalWorklet(this.ctx).then(()=>{
   if(this.effectGeneration!==token||this.stream!==stream||this.prefs.fxMode==='dry')return;
   const n=new AudioWorkletNode(this.ctx,'gozie-vocal-fx',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});
   this.effectNode=n;n.onprocessorerror=()=>{if(this.effectNode===n){this.disposeEffect();this.effectGains(0,true);this.setEffectStatus('unavailable')}};
   this.gateGain.connect(n).connect(this.wetEffectGain);this.syncEffect()
  }).catch(()=>{if(this.effectGeneration===token&&this.stream===stream){this.disposeEffect();this.effectGains(0,true);this.setEffectStatus('unavailable')}})
 }
 routes(){
  if(!this.stream||!this.monitorGain)return;
  const monitor=!!(this.monitor&&this.monitorTarget),record=!!(this.recordArmed&&this.recording&&this.recordTarget);
  this.param(this.monitorGain.gain,monitor?this.masterLevel:0,!monitor||this.masterLevel===0);this.param(this.recordGain.gain,record?this.masterLevel:0,!record||this.masterLevel===0);
 }
 setMaster(level){this.masterLevel=typeof level==='number'&&Number.isFinite(level)?clamp(level,0,1):1;this.routes()}
 setMonitoring(on){this.monitor=!!(this.stream&&on);this.routes()}
 setRecordArmed(on){this.recordArmed=!!(this.stream&&on);this.routes()}
 setRecording(on){this.recording=!!on;this.routes()}
 tick(){
  if(!this.stream||!this.analyser)return;
  this.analyser.getFloatTimeDomainData(this.samples);this.level=rmsDb(this.samples);
  const g=gateDecision(this.level,this.prefs.gateThreshold,this.gateOpen,this.lastAbove,this.now(),this.prefs.gate);
  this.lastAbove=g.lastAbove;if(g.open!==this.gateOpen){this.gateOpen=g.open;this.gateGain.gain.setTargetAtTime(g.open?1:0,this.ctx.currentTime,g.open?.012:.065)}
  this.onLevel(this.level,this.gateOpen);
 }
 stop(){
  const stream=this.stream;this.setMonitoring(false);this.setRecordArmed(false);this.recording=false;this.stream=null;this.disposeEffect();this.setEffectStatus('dry');
  if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}
  for(const [track,cb] of this.endedHandlers)track.removeEventListener?.('ended',cb);this.endedHandlers=[];
  for(const n of this.nodes)try{n.disconnect()}catch{}this.nodes=[];stopStream(stream);this.level=-100;this.onLevel(-100,false);
 }
}
