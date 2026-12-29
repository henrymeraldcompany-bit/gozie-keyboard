import {sustainedProfile,SustainedWaveCache,SUSTAINED_MODELS,sustainedRate} from './sustained-voices.js?v=69';
import {createOutputGuard} from './output-guard.js?v=69';
import {instrumentProfile} from './expressive-instruments.js?v=69';
import {grandPianoProfile,hammerNoise,pianoBodyProfile,pianoDamperProfile} from './grand-piano.js?v=69';
import {resolveMultisample} from './multisample.js?v=69';
import {sampleFor,sampleAudioBuffer,samplePitchRate} from './sample-instruments.js?v=69';
import {VOICES,clamp} from './music.js?v=69';
import {resolvePatch,resolveMix} from './voice-editor.js?v=69';
import {defaultDrumSetup,normalizeDrumSetup,drumEdit,mapDrumNote,makeDrumPCM,drumBufferKey} from './drums.js?v=69';
import {physicalProfile,breathNoise} from './physical-voices.js?v=69';
import {tunedFrequency} from './scale-tuning.js?v=69';
import {DynamicsInsert,ModulationInsert,createThreeBandEQ,createMasterBus,updateMasterBus,resolveMasterFX} from './dynamics-insert.js?v=69';
import {resolveExpression,expressionSignal,expressiveCutoff,expressiveVelocity,continuousPitchAllowed,continuousRateAt} from './performance-expression.js?v=69';
export class Synth{
 constructor(){this.ctx=null;this.bend=0;this.notes=new Map();this.all=new Set();this.drums=new Set();this.audioPads=new Set();this.clicks=new Set();this.drumBuffers=new Map();this.sampleBuffers=new Map();this.multiRoundRobin=new Map();this.drumSetup=defaultDrumSetup();this.parts=[];this.airBuffer=null;this.hammerBuffer=null;this.sustainedWaves=null;this.modulation=0;this.localPressure=0}
 prepare(state,offlineContext=null){
  if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC&&!offlineContext)throw Error('Web Audio unavailable');this.offline=!!offlineContext;this.ctx=offlineContext||new AC({latencyHint:'interactive'});const c=this.ctx;this.master=c.createGain();
   // Independent final mix routes let a mic enter the recorder without being
   // heard, and let headphone monitoring stay out of a recording.
   if(!this.offline){this.capture=c.createMediaStreamDestination();this.liveFinal=c.createDynamicsCompressor();this.captureFinal=c.createDynamicsCompressor();for(const mix of [this.liveFinal,this.captureFinal]){mix.threshold.value=-2;mix.knee.value=0;mix.ratio.value=16;mix.attack.value=.003;mix.release.value=.09}this.liveGuard=createOutputGuard(c,c.destination);this.captureGuard=createOutputGuard(c,this.capture);this.liveFinal.connect(this.liveGuard);this.captureFinal.connect(this.captureGuard)}
   this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-15;this.limiter.ratio.value=5;this.master.connect(this.limiter);
   if(this.offline){const fx=resolveMasterFX(state.masterFX),processed=fx.compressor.enabled||Object.values(fx.eq).some(x=>x!==0);this.offlineGuard=createOutputGuard(c,c.destination);let target=this.offlineGuard;if(processed){const safety=c.createDynamicsCompressor();safety.threshold.value=-2;safety.knee.value=0;safety.ratio.value=16;safety.attack.value=.003;safety.release.value=.09;safety.connect(this.offlineGuard);target=safety}this.masterBuses=[createMasterBus(c,target)];this.limiter.connect(this.masterBuses[0].input)}
   else{this.masterBuses=[createMasterBus(c,this.liveFinal),createMasterBus(c,this.captureFinal)];this.liveMix=this.masterBuses[0].input;this.captureMix=this.masterBuses[1].input;this.limiter.connect(this.liveMix);this.limiter.connect(this.captureMix)}
   this.reverb=c.createConvolver();const len=c.sampleRate*1.7,buffer=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){let d=buffer.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.7)*.4}this.reverb.buffer=buffer;this.wet=c.createGain();this.reverb.connect(this.wet).connect(this.master);
   this.delay=c.createDelay(1);this.delay.delayTime.value=.27;this.feedback=c.createGain();this.feedback.gain.value=.25;this.delay.connect(this.feedback).connect(this.delay);this.delayWet=c.createGain();this.delay.connect(this.delayWet).connect(this.master);
   for(let i=0;i<26;i++){const gain=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():c.createGain();const {low,mid,high}=createThreeBandEQ(c,gain),rev=c.createGain(),del=c.createGain(),modOut=c.createGain(),modInsert=new ModulationInsert(c,high,modOut),insert=new DynamicsInsert(c,modOut,pan,{mono:true});pan.connect(this.master);pan.connect(rev).connect(this.reverb);pan.connect(del).connect(this.delay);this.parts.push({gain,pan,low,mid,high,rev,del,insert,modInsert});}
   for(let i=10;i<26;i++)this.parts[i].gain.gain.value=0}
  return this.ctx
 }
 discardUnstartedContext(){const c=this.ctx;if(!c)return false;try{void c.close().catch(()=>{})}catch{}Object.assign(this,new Synth());return true}
 async init(state,offlineContext=null){this.prepare(state,offlineContext);if(!this.offline&&this.ctx.state!=='running')await this.ctx.resume();this.update(state);return this.ctx
 }
 update(s){this.drumSetup=normalizeDrumSetup(s.drumKit);for(const [id,cached] of this.sampleBuffers)if(!s.sampleBank?.some(x=>x.id===id&&x.pcm===cached.pcm))this.sampleBuffers.delete(id);if(!this.ctx)return;for(const asset of s.sampleBank||[])this.sampleBuffer(asset);const t=this.ctx.currentTime;for(const bus of this.masterBuses)updateMasterBus(bus,s.masterFX,t,this.offline);this.master.gain.setTargetAtTime(s.master*.8,t,.015);this.wet.gain.setTargetAtTime(s.reverb*.55,t,.025);this.delayWet.gain.setTargetAtTime(s.delay*.45,t,.025);const solo=s.parts.some(p=>p.solo);s.parts.forEach((p,i)=>{const a=this.parts[i];a.gain.gain.setTargetAtTime(p.enabled&&!p.muted&&(!solo||p.solo)?p.volume:0,t,.018);a.pan.pan?.setTargetAtTime(p.pan,t,.018);this.mix(a,p,t)});for(const o of this.all)if(o.expressive&&!o.releasing)this.applyExpression(o,s.parts[o.part]?.expression,t)}
 mix(a,p,t){const m=resolveMix(p.mix);for(const k of ['low','mid','high'])a[k].gain.setTargetAtTime(m[k],t,.025);a.rev.gain.setTargetAtTime(m.reverbSend,t,.025);a.del.gain.setTargetAtTime(m.delaySend,t,.025);a.modInsert.update(p.modInsert,this.offline);a.insert.update(p.compressor,this.offline)}
 // An OS/context interruption must not replay delay/IR memory after
 // resume. Rebuild only live send internals; keep all saved mixer settings,
 // the original impulse response, recorder and master bus routes intact.
 clearLiveEffectTails(){
  const c=this.ctx;if(!c||this.offline||c.state==='closed'||!this.reverb||!this.delay)return;
  const oldReverb=this.reverb,oldDelay=this.delay,oldFeedback=this.feedback;for(const a of this.parts)a.modInsert.clearTail();
  // Fail closed: even if allocation fails, old buffered sound cannot resume.
  for(const n of [oldReverb,oldDelay,oldFeedback])try{n.disconnect()}catch{}
  try{const r=c.createConvolver(),d=c.createDelay(1),f=c.createGain();r.normalize=oldReverb.normalize;r.buffer=oldReverb.buffer;d.delayTime.value=oldDelay.delayTime.value;f.gain.value=oldFeedback.gain.value;
   r.connect(this.wet);d.connect(f).connect(d);d.connect(this.delayWet);
   for(const a of this.parts){a.rev.disconnect();a.del.disconnect();a.rev.connect(r);a.del.connect(d)}
   this.reverb=r;this.delay=d;this.feedback=f;return true;
  }catch{return false}
 }
 resetMultisampleRoundRobin(from=0,to=26){for(const key of this.multiRoundRobin.keys())if(typeof key==='number'&&key>=from&&key<to||typeof key==='string'&&from===0&&to===26)this.multiRoundRobin.delete(key)}
 sampleBuffer(asset){const cached=this.sampleBuffers.get(asset.id);if(cached&&cached.pcm===asset.pcm&&cached.rate===asset.rate)return cached.buffer;const buffer=sampleAudioBuffer(this.ctx,asset);this.sampleBuffers.set(asset.id,{pcm:asset.pcm,rate:asset.rate,buffer});return buffer}
 note(part,n,velocity,s,{when,duration,id,voice,group='live',expressive=false,pressure,legatoFrom}={}){
  if(!this.ctx||this.ctx.state==='closed')return;const c=this.ctx,t=Math.max(c.currentTime,when??c.currentTime),p=s.parts[part];if(!p?.enabled||p.muted||((part<10?s.parts.slice(0,10):s.parts.slice(10)).some(x=>x.solo)&&!p.solo))return;let asset=null,mapping=null,multiZoneId=null,blendLayers=null;if(voice==null&&p.multisample){const key=group==='multi-preview'?'preview:'+part:part,signature=JSON.stringify(p.multisample),prior=this.multiRoundRobin.get(key),resolved=resolveMultisample(p.multisample,s.sampleBank,n,velocity,prior?.signature===signature?prior.cursor:0);this.multiRoundRobin.set(key,{signature,cursor:resolved.nextCursor});if(resolved.status!=='ready')return;asset=resolved.asset;mapping=resolved.zone.sample;multiZoneId=resolved.zone.id;blendLayers=resolved.layers?.length===2?resolved.layers:null;if(blendLayers){mapping={...mapping};for(const k of ['attack','decay','sustain','release','velocity'])mapping[k]=blendLayers.reduce((sum,l)=>sum+l.zone.sample[k]*l.weight,0)}}else if(voice==null){asset=sampleFor(p.sample,s.sampleBank);mapping=asset?p.sample:null;if(mapping&&(n<mapping.low||n>mapping.high))return}const v=mapping?{...resolvePatch(p.voice),...mapping,model:'sample'}:resolvePatch(voice??p.voice,voice==null?p.patch:undefined),gain=c.createGain(),filter=c.createBiquadFilter();if(!this.offline&&this.all.size>=96){const oldest=[...this.all].find(o=>o.releasing)||this.all.values().next().value;this.stealVoice(oldest)}
  const expr=expressive&&part<4?resolveExpression(p.expression):null;if(expr)velocity=expressiveVelocity(velocity,expr);const key=id??Symbol();if(this.notes.has(key))this.release(this.notes.get(key),.025);const obj={key,gain,nodes:[],multiZoneId,multiZoneIds:blendLayers?.map(x=>x.zone.id)??(multiZoneId?[multiZoneId]:[]),release:v.release,when:t,group,pitches:[],part,note:n,expressive:!!expr,exprPrefs:expr,exprVelocity:velocity,baseCutoff:v.cutoff,pressure:pressure??this.localPressure,externalPressure:pressure!==undefined};if(!this.offline){this.notes.set(key,obj);this.all.add(obj);}filter.type='lowpass';filter.frequency.value=v.cutoff;filter.Q.value=v.resonance;if(expr){obj.exprGain=c.createGain();gain.connect(obj.exprGain).connect(filter)}else gain.connect(filter);filter.connect(this.parts[part].gain);obj.filter=filter;
  const f=tunedFrequency(clamp(n+(p.octave||0)*12,0,127),s.tune,s.scale),legato=expr?.legato&&Number.isFinite(legatoFrom),f0=legato?tunedFrequency(clamp(legatoFrom+(p.octave||0)*12,0,127),s.tune,s.scale):f,attack=legato?Math.min(v.attack,.008):v.attack;
  const setFrequency=(o,ratio)=>{o.frequency.value=f*ratio;if(legato&&expr.glide>0){o.frequency.setValueAtTime(f0*ratio,t);o.frequency.exponentialRampToValueAtTime(f*ratio,t+expr.glide)}};
  const loud=clamp(1-v.velocity+v.velocity*velocity,.02,1),amp=v.model==='grand'?.20*loud**1.35:['steel','tine','fingerbass'].includes(v.model)?.19*loud**1.22:.16*loud;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+attack);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*v.sustain),t+attack+v.decay);
  const osc=(type,ratio=1,vol=1,detune=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;setFrequency(o,ratio);const cents=detune+(ratio===1?0:v.detune);o.detune.value=cents+this.bend;obj.pitches.push({node:o,cents});g.gain.value=vol;o.connect(g).connect(gain);o.start(t);obj.nodes.push(o);if(v.vibrato>0){const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.vibratoRate;depth.gain.value=v.vibrato;lfo.connect(depth).connect(o.detune);lfo.start(t);obj.nodes.push(lfo)}return o};
  const profile=physicalProfile(v.model,v.color,velocity,v.articulation);
  if(blendLayers){
   // Constant-sum blend of two independently pitched/looped samples.
   // Shared note envelope interpolates zone ADSR and velocity sensitivity,
   // preserving seamless endpoints and one key/voice-release owner.
   obj.sampleGains=[];const remaining=new Set();
   for(const layer of blendLayers){const m=layer.zone.sample,src=c.createBufferSource(),g=c.createGain();src.buffer=this.sampleBuffer(layer.asset);src.loop=m.loop;const rate=samplePitchRate(f,m.root);src.playbackRate.value=rate;if(legato&&expr.glide>0){src.playbackRate.setValueAtTime(samplePitchRate(f0,m.root),t);src.playbackRate.exponentialRampToValueAtTime(rate,t+expr.glide)}src.detune.value=this.bend;obj.pitches.push({node:src,cents:0});g.gain.value=m.level*layer.weight;src.connect(g).connect(gain);obj.nodes.push(src);obj.sampleGains.push(g);remaining.add(src);
    if(!this.offline)src.onended=()=>{src.onended=null;remaining.delete(src);try{src.disconnect();g.disconnect()}catch{}if(remaining.size)return;if(this.notes.get(key)===obj)this.notes.delete(key);this.all.delete(obj);for(const node of obj.nodes)if(node!==src)try{node.stop()}catch{}try{this.cleanupNote(obj)}catch{}};
    src.start(t);
   }
  }else if(asset){
   const src=c.createBufferSource(),sampleGain=c.createGain();src.buffer=this.sampleBuffer(asset);src.loop=mapping.loop;const rate=samplePitchRate(f,mapping.root);src.playbackRate.value=rate;if(legato&&expr.glide>0){src.playbackRate.setValueAtTime(samplePitchRate(f0,mapping.root),t);src.playbackRate.exponentialRampToValueAtTime(rate,t+expr.glide)}src.detune.value=this.bend;obj.pitches.push({node:src,cents:0});sampleGain.gain.value=mapping.level;src.connect(sampleGain).connect(gain);obj.nodes.push(src);obj.sampleGain=sampleGain;
   if(!this.offline)src.onended=()=>{src.onended=null;try{src.disconnect()}catch{}if(this.notes.get(key)===obj)this.notes.delete(key);this.all.delete(obj);for(const node of obj.nodes)if(node!==src)try{node.stop()}catch{}try{this.cleanupNote(obj)}catch{}};
   src.start(t);
  }else if(v.model==='grand'){
   const grand=grandPianoProfile(n+(p.octave||0)*12,velocity,v.articulation,v.color,c.sampleRate,f),sum=c.createGain();sum.connect(gain);
   if(v.pianoBody>0||v.pianoDamper>0){
    obj.acousticGate=c.createGain();obj.acousticGate.connect(this.parts[part].gain);obj.acousticNodes=[];obj.acousticTail=0;
    for(const mode of pianoBodyProfile(n+(p.octave||0)*12,velocity,v.pianoBody,v.pianoBodyDecay,c.sampleRate,f)){const band=c.createBiquadFilter(),level=c.createGain();band.type='bandpass';band.frequency.value=mode.hz;band.Q.value=mode.q;level.gain.value=mode.level;filter.connect(band).connect(level).connect(obj.acousticGate);obj.acousticNodes.push(band,level);obj.acousticTail=Math.max(obj.acousticTail,Math.min(1.5,mode.seconds*5))}
    if(v.pianoDamper>0)obj.damper=pianoDamperProfile(n+(p.octave||0)*12,velocity,v.pianoDamper,c.sampleRate);
   }

   for(const h of grand.partials){const o=c.createOscillator(),g=c.createGain();o.type='sine';setFrequency(o,h.ratio);const cents=h.cents+(h.ratio===1?0:v.detune);o.detune.value=this.bend+cents;obj.pitches.push({node:o,cents});g.gain.setValueAtTime(h.level,t);g.gain.exponentialRampToValueAtTime(Math.max(.00002,h.level*h.body),t+h.strikeFall);g.gain.setTargetAtTime(.00001,t+h.strikeFall,h.decay);o.connect(g).connect(sum);o.start(t);obj.nodes.push(o);
    if(v.vibrato>0){const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.vibratoRate;depth.gain.value=v.vibrato;lfo.connect(depth).connect(o.detune);lfo.start(t);obj.nodes.push(lfo)}
   }
   if(!this.hammerBuffer){const data=hammerNoise(c.sampleRate);this.hammerBuffer=c.createBuffer(1,data.length,c.sampleRate);this.hammerBuffer.copyToChannel(data,0)}
   const src=c.createBufferSource(),felt=c.createBiquadFilter(),strike=c.createGain();src.buffer=this.hammerBuffer;felt.type='bandpass';felt.frequency.value=Math.min(c.sampleRate*.4,grand.hammerHz);felt.Q.value=.9;strike.gain.setValueAtTime(grand.hammer,t);strike.gain.setTargetAtTime(.00001,t,grand.hammerDecay);src.connect(felt).connect(strike).connect(sum);src.start(t);src.stop(t+grand.hammerSeconds);obj.nodes.push(src);
  }else if(['steel','tine','fingerbass'].includes(v.model)){
   const model=instrumentProfile(v.model,n+(p.octave||0)*12,velocity,v.articulation,v.color,c.sampleRate,f),sum=c.createGain();sum.connect(gain);
   for(const h of model.partials){const o=c.createOscillator(),g=c.createGain();o.type='sine';setFrequency(o,h.ratio);const cents=h.ratio===1?0:v.detune;o.detune.value=this.bend+cents;obj.pitches.push({node:o,cents});g.gain.setValueAtTime(h.level,t);g.gain.exponentialRampToValueAtTime(Math.max(.00002,h.level*h.body),t+h.fall);g.gain.setTargetAtTime(.00001,t+h.fall,h.decay);o.connect(g).connect(sum);o.start(t);obj.nodes.push(o);
    if(v.vibrato>0){const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.vibratoRate;depth.gain.value=v.vibrato;lfo.connect(depth).connect(o.detune);lfo.start(t);obj.nodes.push(lfo)}
   }
   if(!this.hammerBuffer){const data=hammerNoise(c.sampleRate);this.hammerBuffer=c.createBuffer(1,data.length,c.sampleRate);this.hammerBuffer.copyToChannel(data,0)}
   const src=c.createBufferSource(),band=c.createBiquadFilter(),strike=c.createGain();src.buffer=this.hammerBuffer;band.type='bandpass';band.frequency.value=model.noiseHz;band.Q.value=.8;strike.gain.setValueAtTime(model.noise,t);strike.gain.setTargetAtTime(.00001,t,model.noiseDecay);src.connect(band).connect(strike).connect(sum);src.start(t);src.stop(t+model.noiseSeconds);obj.nodes.push(src);
  }else if(SUSTAINED_MODELS.includes(v.model)){
   const x=sustainedProfile(v.model,n+(p.octave||0)*12,velocity,v.articulation,v.color,c.sampleRate,Math.max(f,f0)),sum=c.createGain(),body=c.createGain();sum.connect(body);
   if(x.brightnessStart&&x.brightnessHold){const shading=c.createBiquadFilter();shading.type='lowpass';shading.Q.value=.55;shading.frequency.setValueAtTime(x.brightnessStart,t);shading.frequency.setTargetAtTime(x.brightnessHold,t,x.brightnessTime);body.connect(shading).connect(gain)}else body.connect(gain);
   this.sustainedWaves??=new SustainedWaveCache(c);
   if(expr&&group==='live'){obj.continuous={signature:JSON.stringify(v),f,origin:f,highestRatio:Math.max(1,...x.main.map((q,i)=>q?(i+1):0),...x.second.map((q,i)=>q?(i+1)*x.secondRatio:0)),waves:[]}}
   const wave=(coefficients,ratio,cents)=>{if(!coefficients.some(z=>z!==0))return;const o=c.createBufferSource();o.buffer=this.sustainedWaves.get(coefficients);o.loop=true;const rate=sustainedRate(f*ratio,o.buffer.length,o.buffer.sampleRate),glide=legato&&expr.glide>0,initial=glide?sustainedRate(f0*ratio,o.buffer.length,o.buffer.sampleRate):rate;o.playbackRate.value=rate;if(glide||obj.continuous)o.playbackRate.setValueAtTime(initial,t);if(glide)o.playbackRate.exponentialRampToValueAtTime(rate,t+expr.glide);o.detune.value=this.bend+cents;obj.pitches.push({node:o,cents});if(obj.continuous)obj.continuous.waves.push({node:o,ratio,ramp:{from:initial,to:rate,start:t,end:t+(glide?expr.glide:0)}});o.connect(sum);o.start(t);obj.nodes.push(o)};
   wave(x.main,1,0);wave(x.second,x.secondRatio,x.secondCents+v.detune);
   if(x.motion>0){const motion=c.createOscillator(),depth=c.createGain();sum.gain.value=1-x.motion;motion.frequency.value=v.model==='drawbar'?v.rotaryRate:x.motionRate;depth.gain.value=x.motion;motion.connect(depth).connect(sum.gain);motion.start(t);obj.nodes.push(motion)}
   if(v.vibrato>0){const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.vibratoRate;depth.gain.value=v.vibrato;lfo.connect(depth);for(const {node} of obj.pitches)depth.connect(node.detune);lfo.start(t);obj.nodes.push(lfo)}
   if(x.noise>0){const transient=!!x.noiseTail;if(transient&&!this.hammerBuffer){const data=hammerNoise(c.sampleRate);this.hammerBuffer=c.createBuffer(1,data.length,c.sampleRate);this.hammerBuffer.copyToChannel(data,0)}if(!transient&&!this.airBuffer){const data=breathNoise(c.sampleRate);this.airBuffer=c.createBuffer(1,data.length,c.sampleRate);this.airBuffer.copyToChannel(data,0)}
    const src=c.createBufferSource(),filt=c.createBiquadFilter(),level=c.createGain();src.buffer=transient?this.hammerBuffer:this.airBuffer;src.loop=!transient;filt.type='bandpass';filt.frequency.value=x.noiseHz;filt.Q.value=.85;level.gain.setValueAtTime(x.noise,t);if(transient)level.gain.setTargetAtTime(.00001,t,x.noiseTail);src.connect(filt).connect(level).connect(body);src.start(t);if(transient)src.stop(t+.047);obj.nodes.push(src)}
  }else if(profile){
   const sum=c.createGain();sum.connect(gain);
   if(profile.rotary){
    sum.gain.value=.76;const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.rotaryRate;depth.gain.value=.23;lfo.connect(depth).connect(sum.gain);lfo.start(t);obj.nodes.push(lfo)
   }
   for(const {ratio,level,decay} of profile.partials){
    if(f*ratio>=c.sampleRate*.46)continue;
    const o=c.createOscillator(),g=c.createGain();setFrequency(o,ratio);o.detune.value=this.bend+(ratio===1?0:v.detune);obj.pitches.push({node:o,cents:ratio===1?0:v.detune});g.gain.setValueAtTime(level,t);if(decay)g.gain.setTargetAtTime(.00001,t,decay);o.connect(g).connect(sum);o.start(t);obj.nodes.push(o);
    if(v.vibrato>0){const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=v.vibratoRate;depth.gain.value=v.vibrato;lfo.connect(depth).connect(o.detune);lfo.start(t);obj.nodes.push(lfo)}
   }
   if(profile.noise){
    if(!this.airBuffer){const pcm=breathNoise(c.sampleRate);this.airBuffer=c.createBuffer(1,pcm.length,c.sampleRate);this.airBuffer.copyToChannel(pcm,0)}
    const src=c.createBufferSource(),filt=c.createBiquadFilter(),g=c.createGain();src.buffer=this.airBuffer;src.loop=true;filt.type='bandpass';filt.frequency.value=profile.noiseHz;filt.Q.value=.9;g.gain.setValueAtTime(profile.noise,t);if(profile.noiseDecay)g.gain.setTargetAtTime(.00001,t,profile.noiseDecay);src.connect(filt).connect(g).connect(sum);src.start(t);obj.nodes.push(src)
   }
  }else switch(v.model){
   case 'piano':osc('triangle',1,.82);osc('sine',2,.24+v.color*.06);osc('sine',3.002,.1);osc('sine',4.015,.045);break;
   case 'fm':{const carrier=osc('sine',1,.9),mod=c.createOscillator(),index=c.createGain();setFrequency(mod,v.fmRatio);mod.detune.value=this.bend;obj.pitches.push({node:mod,cents:0});index.gain.setValueAtTime(f*v.fmIndex,t);index.gain.linearRampToValueAtTime(f*v.fmIndex*.08,t+.45);mod.connect(index).connect(carrier.frequency);mod.start(t);obj.nodes.push(mod);osc('sine',1,.13,3);break}
   case 'organ':[1,2,3,4,6].forEach((r,i)=>osc('sine',r,[.75,.32,.18,.17,.07][i]*(1+(i?v.color*.17:0))));break;
   case 'pluck':osc('triangle',1,.9);osc('sine',2,.25);osc('sine',3,.12+v.color*.04);break;
   case 'bass':osc(v.color>1?'sawtooth':'triangle',1,.75);osc('sine',.5,.25);break;
   case 'strings':case 'pad':case 'choir':osc('triangle',1,.42,-5);osc('triangle',1,.42,5);osc('sine',2,.22+v.color*.04);if(v.model==='pad')osc('sine',.5,.22);break;
   case 'flute':osc('sine',1,.95);osc('sine',2,.13);break;
   case 'brass':case 'reed':case 'lead':osc(v.model==='reed'||v.color===1?'square':'sawtooth',1,.5);osc('triangle',1,.42,-3);break;
   case 'custom':osc(v.wave,1,1-v.osc2*.5,-v.detune/2);if(v.osc2>0)osc(v.wave2,1,v.osc2,v.detune/2);break;
   default:osc('triangle');
  }
  if(expr)this.applyExpression(obj,expr,t,true);
  if(duration!=null)this.release(obj,v.release,t+duration);
  return obj
 }
 // Continuous legato is limited to compatible sustained procedural
 // voices. No new oscillator, breath attack or gain envelope is triggered.
 retuneContinuous(obj,n,velocity,s,{pressure,time}={}){
  const c=this.ctx,p=s.parts[obj?.part],old=obj?.continuous;if(!c||!old||!p||obj.releasing||!obj.expressive||!s.mono||s.sustain||!p.enabled||p.muted||s.parts.slice(0,10).some(x=>x.solo)&&!p.solo||p.sample||p.multisample)return false;
  const pref=resolveExpression(p.expression),v=resolvePatch(p.voice,p.patch);if(!pref.continuousLegato||JSON.stringify(v)!==old.signature)return false;
  const f=tunedFrequency(clamp(n+(p.octave||0)*12,0,127),s.tune,s.scale);if(!continuousPitchAllowed(old.origin,f,c.sampleRate,old.highestRatio)||!continuousPitchAllowed(old.f,f,c.sampleRate,old.highestRatio))return false;
  const t=Math.max(c.currentTime,obj.when,time??0);
  for(const wave of old.waves){
   const {node,ratio,ramp}=wave,param=node.playbackRate,target=sustainedRate(f*ratio,node.buffer.length,node.buffer.sampleRate),anchor=continuousRateAt(ramp,t);
   // Holding a parameter alone does not insert an explicit future start
   // event in every engine. Anchor before ramping so a later glide never
   // changes the pitch *before* its intended transition time.
   try{param.cancelAndHoldAtTime(t)}catch{param.cancelScheduledValues(t)}
   param.setValueAtTime(pref.glide<=0?target:anchor,t);
   if(pref.glide>0)param.exponentialRampToValueAtTime(target,t+pref.glide);
   wave.ramp={from:pref.glide>0?anchor:target,to:target,start:t,end:t+pref.glide};
  }
  old.f=f;obj.note=n;obj.exprVelocity=expressiveVelocity(velocity,pref);obj.pressure=pressure??this.localPressure;obj.externalPressure=pressure!==undefined;this.applyExpression(obj,pref,t);return true;
 }
 transferContinuous(oldKey,newKey,n,velocity,s,options={}){
  if(this.offline||this.notes.has(newKey))return null;const obj=this.notes.get(oldKey);
  if(!this.retuneContinuous(obj,n,velocity,s,options))return null;
  this.notes.delete(oldKey);obj.key=newKey;this.notes.set(newKey,obj);return obj;
 }
 applyExpression(obj,raw,t=this.ctx?.currentTime??0,immediate=false){if(!obj?.expressive||obj.releasing||!this.ctx)return;const p=resolveExpression(raw),signal=expressionSignal(p,this.modulation,obj.pressure,obj.exprVelocity),signature=JSON.stringify(signal);obj.exprPrefs=p;if(obj.exprSignature===signature&&!immediate)return;obj.exprSignature=signature;const time=Math.max(t,obj.when);
  const update=(param,v)=>{if(immediate)param.setValueAtTime(v,time);else param.setTargetAtTime(v,time,.015)};
  update(obj.exprGain.gain,signal.gain);
  // Neutral expression preserves the exact factory/custom filter. Nonzero offsets are bounded before smoothing.
  update(obj.filter.frequency,signal.cutoffOctaves===0?obj.baseCutoff:expressiveCutoff(obj.baseCutoff,this.ctx.sampleRate,signal.cutoffOctaves));
  if(signal.depth>0&&!obj.exprLFO){const lfo=this.ctx.createOscillator(),depth=this.ctx.createGain();lfo.frequency.value=signal.rate;depth.gain.value=0;lfo.connect(depth);for(const {node} of obj.pitches)depth.connect(node.detune);lfo.start(time);obj.nodes.push(lfo);obj.exprLFO=lfo;obj.exprDepth=depth}
  if(obj.exprLFO){update(obj.exprLFO.frequency,signal.rate);update(obj.exprDepth.gain,signal.depth)}
 }
 setModulation(value){this.modulation=clamp(Number.isFinite(value)?value:0,0,1);if(this.ctx)for(const o of this.all)this.applyExpression(o,o.exprPrefs)}
 setLocalPressure(value){this.localPressure=clamp(Number.isFinite(value)?value:0,0,1);if(this.ctx)for(const o of this.all)if(o.expressive&&!o.externalPressure){o.pressure=this.localPressure;this.applyExpression(o,o.exprPrefs)}}
 setPressure(key,value,claim=false){const o=this.notes.get(key);if(!o?.expressive||o.releasing)return;if(claim)o.externalPressure=true;o.pressure=clamp(Number.isFinite(value)?value:0,0,1);this.applyExpression(o,o.exprPrefs)}
 clearTouchPressure(key){const o=this.notes.get(key);if(!o?.expressive||o.releasing)return;o.externalPressure=false;o.pressure=this.localPressure;this.applyExpression(o,o.exprPrefs)}
 playDamper(obj,t){
  const c=this.ctx,d=obj.damper;if(!d||!obj.acousticGate||!this.hammerBuffer||!c)return;
  const src=c.createBufferSource(),band=c.createBiquadFilter(),level=c.createGain();src.buffer=this.hammerBuffer;band.type='bandpass';band.frequency.value=d.hz;band.Q.value=.65;level.gain.setValueAtTime(d.level,t);level.gain.setTargetAtTime(.00001,t,d.decay);src.connect(band).connect(level).connect(obj.acousticGate);src.start(t);src.stop(t+d.seconds);obj.nodes.push(src);obj.acousticNodes.push(src,band,level);
 }
 cleanupNote(o){for(const g of o.sampleGains||[])g.disconnect();o.sampleGain?.disconnect();o.gain.disconnect();o.exprGain?.disconnect();o.exprDepth?.disconnect();o.filter?.disconnect();for(const n of o.acousticNodes||[])n.disconnect();o.acousticGate?.disconnect()}
 stealVoice(obj){
  if(!obj||!this.ctx)return;const t=this.ctx.currentTime;try{try{obj.gain.gain.cancelAndHoldAtTime(t)}catch{obj.gain.gain.cancelScheduledValues(t)}obj.gain.gain.setTargetAtTime(.00001,t,.004);obj.acousticGate?.gain.setTargetAtTime(0,t,.004);for(const node of obj.nodes)try{node.stop(t+.028)}catch{}}catch{}
  obj.releasing=true;if(this.notes.get(obj.key)===obj)this.notes.delete(obj.key);this.all.delete(obj);setTimeout(()=>{try{this.cleanupNote(obj)}catch{}},65)
 }
 release(obj,release=obj?.release??.15,time){if(!obj||obj.releasing||!this.ctx)return;obj.releasing=true;const t=Math.max(this.ctx.currentTime,obj.when,time??0),end=t+Math.max(.02,release);try{obj.gain.gain.cancelAndHoldAtTime(t)}catch{obj.gain.gain.cancelScheduledValues(t)}obj.gain.gain.setTargetAtTime(.00001,t,Math.max(.008,release/5));for(const n of obj.nodes){try{n.stop(end+.07)}catch{}}
  this.playDamper(obj,t);
  if(this.offline)return;if(this.notes.get(obj.key)===obj)this.notes.delete(obj.key);setTimeout(()=>{this.all.delete(obj);this.cleanupNote(obj)},Math.max(0,(end+(obj.acousticTail||0)-this.ctx.currentTime)*1000+100))}
 pitchBend(semitones){this.bend=100*clamp(semitones,-2,2);if(this.ctx)for(const o of this.all)for(const {node,cents} of o.pitches)node.detune.setTargetAtTime(cents+this.bend,this.ctx.currentTime,.02)}
 off(key){this.release(this.notes.get(key))}
 updateSong(tracks){if(!this.ctx)return;const t=this.ctx.currentTime,solo=tracks.some(p=>p.solo);tracks.forEach((p,i)=>{const a=this.parts[10+i];if(!a)return;a.gain.gain.setTargetAtTime(p.enabled&&!p.muted&&(!solo||p.solo)?p.volume:0,t,.018);a.pan.pan?.setTargetAtTime(p.pan,t,.018);this.mix(a,p,t)})}
 // Raw Audio Link pads bypass the pitched voice envelope/tuning and retain
 // the original decoded PCM rate; part 8 carries the existing Pads mix.
 startAudioPad(asset,level,when,loop,group,onEnded=()=>{}){
  if(!this.ctx||!asset||!this.parts[8])return null;
  const c=this.ctx,t=Math.max(c.currentTime,when??c.currentTime),source=c.createBufferSource(),gain=c.createGain();
  source.buffer=this.sampleBuffer(asset);source.playbackRate.value=1;source.detune.value=0;source.loop=!!loop;
  gain.gain.setValueAtTime(clamp(Number.isFinite(level)?level:.8,0,1),t);source.connect(gain).connect(this.parts[8].gain);
  const o={source,gain,group,when:t};this.audioPads.add(o);
  const cleanup=()=>{if(!this.audioPads.delete(o))return;source.onended=null;try{source.disconnect();gain.disconnect()}catch{}onEnded()};
  o.cleanup=cleanup;source.onended=cleanup;
  try{source.start(t)}catch(e){cleanup();throw e}return o
 }
 // Each Audio Style beat owns one exact local PCM slice. Distinct sources
 // make real tempo/section changes causal, and hard arranger Stop cancels
 // even lookahead starts through the same group cleanup as note tracks.
 endAudioStyleAt(when){
  if(!this.ctx)return;const now=this.ctx.currentTime,t=Math.max(now,when);
  for(const o of this.audioPads){if(!o.audioStyle||o.end<=t)continue;const fade=Math.max(now,t-.003);
   try{try{o.gain.gain.cancelAndHoldAtTime(fade)}catch{o.gain.gain.cancelScheduledValues(fade);o.gain.gain.setValueAtTime(o.level,fade)}o.gain.gain.linearRampToValueAtTime(0,t);o.source.stop(t)}catch{}o.end=t;
  }
 }
 startAudioStyleBeat(plan,when){
  if(!this.ctx||this.ctx.state!=='running'||plan?.status!=='ready'||!this.parts[4])return null;
  const c=this.ctx,t=Math.max(c.currentTime,when),end=t+plan.outputDuration,fade=Math.min(.003,plan.outputDuration/8),source=c.createBufferSource(),gain=c.createGain(),level=clamp(plan.level,0,1);
  source.buffer=this.sampleBuffer(plan.asset);source.playbackRate.value=plan.rate;source.detune.value=0;source.loop=false;
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+fade);gain.gain.setValueAtTime(level,end-fade);gain.gain.linearRampToValueAtTime(0,end);source.connect(gain).connect(this.parts[4].gain);
  const o={source,gain,group:'arranger',when:t,end,level,audioStyle:true};this.audioPads.add(o);
  const cleanup=()=>{if(!this.audioPads.delete(o))return;source.onended=null;try{source.disconnect();gain.disconnect()}catch{}};o.cleanup=cleanup;source.onended=cleanup;
  try{source.start(t,plan.offset,plan.duration);source.stop(end)}catch(e){cleanup();throw e}return o
 }
 setAudioPadLevel(group,level){if(!this.ctx||!Number.isFinite(level))return;for(const o of this.audioPads)if(o.group===group){const t=Math.max(o.when,this.ctx.currentTime);o.gain.gain.cancelScheduledValues(t);if(this.ctx.currentTime<o.when)o.gain.gain.setValueAtTime(clamp(level,0,1),t);else o.gain.gain.setTargetAtTime(clamp(level,0,1),t,.012)}}
 stopAudioPad(group){if(!this.ctx)return;const now=this.ctx.currentTime;for(const o of [...this.audioPads]){if(group&&o.group!==group)continue;try{o.gain.gain.cancelScheduledValues(now);o.gain.gain.setValueAtTime(0,now);o.source.stop(now)}catch{}o.cleanup()}}
 stopGroup(group){if(!this.ctx)return;this.stopAudioPad(group);const t=this.ctx.currentTime;for(const o of [...this.all]){if(group&&o.group!==group)continue;try{o.gain.gain.cancelScheduledValues(t);o.gain.gain.setValueAtTime(0,t);if(o.acousticGate){o.acousticGate.gain.cancelScheduledValues(t);o.acousticGate.gain.setValueAtTime(0,t)}for(const n of o.nodes){try{n.stop(t+.025)}catch{}}}catch{}this.notes.delete(o.key);this.all.delete(o);setTimeout(()=>{try{this.cleanupNote(o)}catch{}},40)}for(const o of [...this.drums]){if(group&&o.group!==group)continue;try{o.gain.gain.cancelScheduledValues(t);o.gain.gain.setValueAtTime(0,t);o.source.stop(t+.02)}catch{}this.drums.delete(o)}for(const x of [...this.clicks]){if(group&&group!=='arranger')continue;try{x.gain.gain.cancelScheduledValues(t);x.gain.gain.setValueAtTime(0,t);x.node.stop(t+.005)}catch{}this.clicks.delete(x)}}
 panic(){this.stopGroup();this.resetMultisampleRoundRobin()}
 drum(n,velocity,when,duration=.14,part=4,group='live'){
  if(!this.ctx||!this.parts[part])return;
  const c=this.ctx,t=Math.max(c.currentTime,when??c.currentTime),note=mapDrumNote(n),setup=this.drumSetup,edit=drumEdit(setup,note);
  const vol=clamp(Number.isFinite(velocity)?velocity:0,0,1)*edit.level;
  if(vol<=0)return;
  const key=drumBufferKey(note,setup.kit,velocity,setup.model);let buffer=this.drumBuffers.get(key);
  if(!buffer){const pcm=makeDrumPCM(note,setup.kit,c.sampleRate,velocity,setup.model);buffer=c.createBuffer(1,pcm.length,c.sampleRate);buffer.copyToChannel(pcm,0);if(this.drumBuffers.size>=64)this.drumBuffers.delete(this.drumBuffers.keys().next().value);this.drumBuffers.set(key,buffer)}
  // One-shot tails retain natural decay, independent of MIDI held-note length.
  // A pedal/closed/open hi-hat chokes a preceding open hat in its own track.
  if([42,44,46].includes(note))for(const o of this.drums){if(o.note===46&&o.part===part&&o.group===group&&o.when<=t){
   try{o.gain.gain.cancelScheduledValues(t);o.gain.gain.setTargetAtTime(.00001,t,.006);o.source.stop(t+.03)}catch{}
  }}
  const g=c.createGain(),src=c.createBufferSource();src.buffer=buffer;src.playbackRate.value=2**(edit.tune/12);
  g.gain.setValueAtTime(vol*.44,t);src.connect(g).connect(this.parts[part].gain);
  const o={gain:g,source:src,group,note,part,when:t};this.drums.add(o);
  src.onended=()=>{this.drums.delete(o);try{src.disconnect();g.disconnect()}catch{}};src.start(t);
 }
 click(when,accent){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=accent?1100:780;g.gain.setValueAtTime(.12,when);g.gain.exponentialRampToValueAtTime(.0001,when+.06);o.connect(g).connect(this.parts[9].gain);const x={gain:g,node:o};this.clicks.add(x);o.onended=()=>{this.clicks.delete(x);try{o.disconnect();g.disconnect()}catch{}};o.start(when);o.stop(when+.07)}
}
