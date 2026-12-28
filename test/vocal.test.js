import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VocalChannel,defaultVocalPrefs,normalizeVocalPrefs,rmsDb,gateDecision,stopStream} from '../src/vocal.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
function fixture(){
 const nodes=[],timers=new Map();let time=0,n=0,signal=0,stopped=0,ended,endedCalls=0;
 const param=value=>({value,setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
 const node=()=>{const a={gain:param(1),frequency:param(0),Q:param(1),threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0),delayTime:param(0),fftSize:32,outputs:[],dead:false,connect(b){this.outputs.push(b);return b},disconnect(){this.dead=true;this.outputs=[]},getFloatTimeDomainData(b){b.fill(signal)}};nodes.push(a);return a};
 const ctx={sampleRate:8000,currentTime:0,createGain:node,createBiquadFilter:node,createDynamicsCompressor:node,createAnalyser:node,createConvolver:node,createDelay:node,createMediaStreamSource:node,createBuffer(ch,length){const a=Array.from({length:ch},()=>new Float32Array(length));return {getChannelData:i=>a[i]}}};
 const track={readyState:'live',stop(){stopped++;this.readyState='ended'},addEventListener(k,cb){ended=cb},removeEventListener(){ended=null}};
 const stream={getTracks:()=>[track],getAudioTracks:()=>[track]},monitorTarget=node(),recordTarget=node(),meter=[];
 const channel=new VocalChannel({ctx,monitorTarget,recordTarget,prefs:defaultVocalPrefs(),onLevel:(...args)=>meter.push(args),onEnded:()=>{endedCalls++;channel.stop()},setTimer:cb=>{timers.set(++n,cb);return n},clearTimer:i=>timers.delete(i),now:()=>time});
 return {channel,stream,track,monitorTarget,recordTarget,nodes,timers,meter,setSignal:(s,t)=>{signal=s;time=t;channel.tick()},stopped:()=>stopped,ended:()=>ended?.(),endedCalls:()=>endedCalls};
}
test('vocal preferences are bounded and never persist mic permission, session or recording state',()=>{
 const raw={gain:99,highpass:-1,threshold:-100,ratio:0,gateThreshold:-10,reverbSend:Infinity,delaySend:.5,low:-99,gate:true,monitor:true,recordArmed:true,active:true,deviceId:'private-id'};
 const prefs=normalizeVocalPrefs(raw);assert.deepEqual(prefs,{...defaultVocalPrefs(),gain:2,highpass:25,threshold:-50,ratio:1,gateThreshold:-20,delaySend:.5,low:-12,gate:true});
 assert(!Object.hasOwn(prefs,'monitor'));assert(!Object.hasOwn(prefs,'deviceId'));
 const p=emptyProject();p.settings.vocalPrefs=raw;p.registrations=[p.settings];p.playlist=[{name:'Vocal setup',setup:p.settings}];
 const n=validateProject(JSON.parse(JSON.stringify(p)));for(const setup of [n.settings,n.registrations[0],n.playlist[0].setup])assert.deepEqual(setup.vocalPrefs,prefs);
 const old={...n.settings};delete old.vocalPrefs;assert.deepEqual(validateProject({version:1,settings:old},n).settings.vocalPrefs,prefs);
 assert.deepEqual(registrationRecall(n.settings,old,{enabled:true,categories:['vocal']}).vocalPrefs,prefs);
});
test('independent monitor and capture routing default off, capture requires arming AND actual recording',()=>{
 const r=fixture(),c=r.channel;c.connect(r.stream);
 assert.equal(c.monitorGain.gain.value,0);assert.equal(c.recordGain.gain.value,0);assert.deepEqual(c.monitorGain.outputs,[r.monitorTarget]);assert.deepEqual(c.recordGain.outputs,[r.recordTarget]);
 c.setMaster(.7);c.setMonitoring(true);assert.equal(c.monitorGain.gain.value,.7);assert.equal(c.recordGain.gain.value,0);
 c.setRecordArmed(true);assert.equal(c.recordGain.gain.value,0);c.setRecording(true);assert.equal(c.recordGain.gain.value,.7);
 c.setMonitoring(false);assert.equal(c.monitorGain.gain.value,0);assert.equal(c.recordGain.gain.value,.7);
 c.setPrefs({...defaultVocalPrefs(),mute:true});assert.equal(c.muteGain.gain.value,0);
 c.setRecording(false);assert.equal(c.recordGain.gain.value,0);c.setMonitoring(true);c.setMaster(0);assert.equal(c.monitorGain.gain.value,0);
 c.stop();assert.equal(r.stopped(),1);assert.equal(r.timers.size,0);assert.equal(c.stream,null);assert.equal(c.monitor,false);assert.equal(c.recordArmed,false);assert(c.nodes.length===0);
});
test('DSP parameters affect dedicated nodes and sends without activating either output',()=>{
 const r=fixture(),c=r.channel;c.connect(r.stream);
 c.setPrefs({...defaultVocalPrefs(),gain:1.4,highpass:200,low:-6,mid:4,high:5,compressor:false,threshold:-30,ratio:6,reverbSend:.8,delaySend:.6});
 assert.equal(c.input.gain.value,1.4);assert.equal(c.highpass.frequency.value,200);assert.equal(c.low.gain.value,-6);assert.equal(c.mid.gain.value,4);assert.equal(c.high.gain.value,5);assert.equal(c.comp.ratio.value,1);assert.equal(c.comp.threshold.value,0);assert.equal(c.reverbSend.gain.value,.4);assert.equal(c.delaySend.gain.value,.27);assert.equal(c.monitorGain.gain.value,0);assert.equal(c.recordGain.gain.value,0);
 c.setPrefs({...c.prefs,compressor:true});assert.equal(c.comp.ratio.value,6);assert.equal(c.comp.threshold.value,-30);c.stop();
});
test('meter and gate use RMS, hysteresis and hold; quiet input does not open a closed gate',()=>{
 assert.equal(rmsDb(new Float32Array(16)),-100);assert(Math.abs(rmsDb(new Float32Array(16).fill(.1))+20)<.01);
 assert.equal(gateDecision(-60,-48,false,-Infinity,0).open,false);assert.equal(gateDecision(-45,-48,false,-Infinity,0).open,true);assert.equal(gateDecision(-60,-48,true,0,100).open,true);assert.equal(gateDecision(-60,-48,true,0,141).open,false);
 const r=fixture(),c=r.channel;c.prefs={...defaultVocalPrefs(),gate:true,gateThreshold:-40};c.connect(r.stream);assert.equal(c.gateGain.gain.value,0);
 r.setSignal(.2,0);assert.equal(c.gateOpen,true);assert.equal(c.gateGain.gain.value,1);r.setSignal(0,100);assert.equal(c.gateOpen,true);r.setSignal(0,150);assert.equal(c.gateOpen,false);assert.equal(c.gateGain.gain.value,0);c.stop();
});
test('device-ended cleanup releases tracks, removes meter timers and disconnects routes',()=>{
 const r=fixture(),c=r.channel;c.connect(r.stream);c.setMonitoring(true);c.setRecordArmed(true);c.setRecording(true);r.ended();assert.equal(r.endedCalls(),1);assert.equal(r.stopped(),1);assert.equal(c.monitorGain.gain.value,0);assert.equal(c.recordGain.gain.value,0);assert.equal(r.timers.size,0);assert(r.nodes.filter(x=>x!==r.monitorTarget&&x!==r.recordTarget).every(n=>n.dead));stopStream(r.stream);assert.equal(r.stopped(),2);
});

test('wet worklet loads only explicit connected mode, late load cannot attach after Stop, dry/error releases preserve route opt-in',async()=>{
 const orig=globalThis.AudioWorkletNode,nodes=[];class FakeWorklet{constructor(){this.outputs=[];this.messages=[];this.port={postMessage:m=>{this.messages.push(m);if(m.type==='dispose')queueMicrotask(()=>this.port.onmessage?.({data:{type:'disposed'}}))},close:()=>{this.closed=true}};nodes.push(this)}connect(n){this.outputs.push(n);return n}disconnect(){this.disconnected=true;this.outputs=[]}}
 globalThis.AudioWorkletNode=FakeWorklet;
 try{
  const r=fixture(),c=r.channel;let loads=0,resolve;const deferred=new Promise(a=>resolve=a);c.ctx.audioWorklet={addModule(){loads++;return deferred}};
  c.setPrefs({...defaultVocalPrefs(),fxMode:'harmony'});assert.equal(loads,0);c.connect(r.stream);await Promise.resolve();assert.equal(loads,1);assert.equal(c.effectStatus,'loading');assert.equal(c.monitorGain.gain.value,0);c.stop();resolve();await new Promise(r=>setTimeout(r,0));assert.equal(nodes.length,0);assert.equal(c.stream,null);
  const fresh=fixture(),f=fresh.channel;f.ctx.audioWorklet={addModule:async()=>{loads++}};f.connect(fresh.stream);await Promise.resolve();assert.equal(loads,1);f.setPrefs({...defaultVocalPrefs(),fxMode:'vocoder',fxMix:.75});await new Promise(r=>setTimeout(r,0));assert.equal(f.effectStatus,'active');assert.equal(nodes.length,1);assert.equal(f.dryEffectGain.gain.value,.25);assert.equal(f.wetEffectGain.gain.value,.75);assert.equal(f.monitorGain.gain.value,0);assert.equal(f.recordGain.gain.value,0);assert.equal(nodes[0].messages[0].prefs.fxMode,'vocoder');
  f.setPrefs({...f.prefs,fxMode:'dry'});await Promise.resolve();assert.equal(f.effectStatus,'dry');assert.equal(f.wetEffectGain.gain.value,0);assert(nodes[0].disconnected);assert(nodes[0].messages.some(m=>m.type==='dispose'));assert(nodes[0].closed);f.stop();
  const unavailable=fixture(),u=unavailable.channel;u.ctx.audioWorklet={addModule:async()=>{throw Error('fixture module load failed')}};u.setPrefs({...defaultVocalPrefs(),fxMode:'harmony',fxMix:1});u.connect(unavailable.stream);await new Promise(r=>setTimeout(r,0));assert.equal(u.effectStatus,'unavailable');assert.equal(u.dryEffectGain.gain.value,1);assert.equal(u.wetEffectGain.gain.value,0);assert.equal(u.monitorGain.gain.value,0);u.stop()
 }finally{if(orig===undefined)delete globalThis.AudioWorkletNode;else globalThis.AudioWorkletNode=orig}
});
