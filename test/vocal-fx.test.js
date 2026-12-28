import test from 'node:test';
import assert from 'node:assert/strict';
import {VocalFXDSP,defaultVocalFX,normalizeVocalFX} from '../src/vocal-fx-dsp.js';
import {normalizeVocalPrefs} from '../src/vocal.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
const sr=22050;
function render(p,source,seconds=2){const d=new VocalFXDSP(sr);d.configure(p);const a=new Float32Array(sr*seconds);for(let i=0;i<a.length;i++)a[i]=d.process(source(i/sr));return {d,a:a.slice(sr)}}
const amplitude=(a,f)=>{let r=0,m=0;for(let i=0;i<a.length;i++){const t=2*Math.PI*f*i/sr;r+=a[i]*Math.cos(t);m+=a[i]*Math.sin(t)}return Math.hypot(r,m)*2/a.length};
const peakNear=(a,f,span=8)=>Math.max(...Array.from({length:span*2+1},(_,i)=>amplitude(a,f-span+i)));
const rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
test('fixed harmony genuinely shifts synthetic PCM above and below source pitch; bypass and cleanup silent',()=>{
 for(const shift of [7,-5,12]){const {d,a}=render({fxMode:'harmony',harmonyShift:shift},t=>.2*Math.sin(2*Math.PI*440*t)),want=440*2**(shift/12);assert(peakNear(a,Math.round(want))>.08);assert(peakNear(a,Math.round(want))>amplitude(a,440)*20);assert(Math.max(...a.map(Math.abs))<=.85);d.dispose();assert.equal(d.process(.5),0);assert(d.pitch.buffer.every(v=>v===0))}
 const dry=render({fxMode:'dry'},()=>.7);assert.equal(rms(dry.a),0)
});
test('12-band vocoder transfers changing input band envelopes onto original carrier harmonics; no free carrier through silence',()=>{
 const low=render({fxMode:'vocoder',vocoderRoot:55},t=>.25*Math.sin(2*Math.PI*350*t)),high=render({fxMode:'vocoder',vocoderRoot:55},t=>.25*Math.sin(2*Math.PI*1800*t));const bands=a=>({low:amplitude(a,196)+amplitude(a,392),high:amplitude(a,1568)+amplitude(a,1764)+amplitude(a,1960)}),l=bands(low.a),h=bands(high.a);
 assert(l.low>l.high*5);assert(h.high>l.high*2);assert(h.high/h.low>l.high/l.low*5);
 const changed=render({fxMode:'vocoder',vocoderRoot:60},t=>.25*Math.sin(2*Math.PI*350*t));assert(peakNear(changed.a,262,3)>.04);assert(peakNear(changed.a,262,3)>amplitude(changed.a,196)*8);
 const odd=render({fxMode:'vocoder',vocoderRoot:55,vocoderCarrier:'pulse'},t=>.25*Math.sin(2*Math.PI*350*t));assert(amplitude(odd.a,392)<amplitude(low.a,392)*.5);
 let v=0;for(let i=0;i<sr;i++)v=high.d.process(0);assert(Math.abs(v)<.00001);assert(high.d.vocoder.envelopes.every(x=>x<.00001));high.d.dispose();assert(high.d.vocoder.envelopes.every(x=>x===0));
});
test('vocal DSP preferences sanitize and round-trip without activation, raw input or routes',()=>{
 const prefs=normalizeVocalPrefs({fxMode:'vocoder',fxMix:2,vocoderRoot:200,vocoderCarrier:'pulse',harmonyShift:0,monitor:true,recordArmed:true,rawPCM:[1,2]});assert.equal(prefs.fxMode,'vocoder');assert.equal(prefs.fxMix,1);assert.equal(prefs.vocoderRoot,72);assert.equal(prefs.harmonyShift,7);assert(!Object.hasOwn(prefs,'monitor'));assert(!Object.hasOwn(prefs,'rawPCM'));assert.deepEqual(normalizeVocalFX({fxMode:'invalid'}),defaultVocalFX());
 const p=emptyProject();p.settings.vocalPrefs=prefs;p.registrations=[p.settings];const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(restored.settings.vocalPrefs,prefs);assert.deepEqual(restored.registrations[0].vocalPrefs,prefs);const other=emptyProject().settings;assert.deepEqual(registrationRecall(other,restored.settings,{enabled:true,categories:['vocal']}).vocalPrefs,other.vocalPrefs)
});
