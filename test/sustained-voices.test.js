import test from 'node:test';import assert from 'node:assert/strict';
import {sustainedProfile,SUSTAINED_MODELS,sustainedPCM,sustainedRate,TABLE_LENGTH,SustainedWaveCache,MAX_SUSTAINED_WAVES} from '../src/sustained-voices.js';
import {VOICES} from '../src/music.js';import {resolvePatch,voicePatchFile,importVoicePatch} from '../src/voice-editor.js';import {voiceProgram,gmVoice} from '../src/sequencer.js';
const energy=p=>p.main.slice(1).reduce((n,x)=>n+x*x,0)/p.main[0]**2;
test('original continuous profiles keep exact fundamental, bounded energy, velocity articulation and distinct held models',()=>{
 for(const model of SUSTAINED_MODELS){const soft=sustainedProfile(model,60,.25),hard=sustainedProfile(model,60,.85),low=sustainedProfile(model,36,.85),high=sustainedProfile(model,100,.85);
 for(const p of [soft,hard,low,high]){assert(p.main[0]>0);assert(p.main.length<=12);assert(p.main.concat(p.second).reduce((n,x)=>n+Math.abs(x),0)<1.31);assert(p.motion>0&&p.motion<.2);assert(p.noise>0&&p.noiseHz>0);assert(p.main.every(Number.isFinite))}
 if(model==='drawbar'){assert.deepEqual(soft.main,hard.main);assert.deepEqual(soft.second,hard.second);assert(hard.noise>soft.noise);assert.equal(hard.secondRatio,.5);assert.equal(hard.second[1],0);assert(hard.noiseTail>0)}else{assert(energy(hard)>energy(soft)*1.6);assert.equal(energy(sustainedProfile(model,60,.25,0)),energy(sustainedProfile(model,60,.85,0)));assert(hard.brightnessStart<hard.brightnessHold);assert.equal(hard.noiseTail,0)}
 }
 assert(sustainedProfile('bowed',60,.8,1,1).second.length>0);assert.equal(sustainedProfile('bowed',60,.8,1,2).second.length,0);assert.notDeepEqual(sustainedProfile('drawbar',60,.8,1,1).main,sustainedProfile('drawbar',60,.8,1,3).main);
 assert.equal(sustainedProfile('air',60,.8),null);
});
test('procedural period has no DC, exact harmonic placement, sample-rate-invariant pitch and bounded LRU',()=>{
 const pcm=sustainedPCM([0,.5,-.25]);assert.equal(pcm.length,TABLE_LENGTH);assert(Math.abs(pcm.reduce((n,x)=>n+x,0)/pcm.length)<1e-7);
 const coefficient=h=>pcm.reduce((sum,x,i)=>sum+x*Math.sin(2*Math.PI*h*i/pcm.length),0)*2/pcm.length;assert(Math.abs(coefficient(1))<1e-6);assert(Math.abs(coefficient(2)-.5)<1e-6);assert(Math.abs(coefficient(3)+.25)<1e-6);for(const sr of [22050,44100,48000,96000])assert(Math.abs(sustainedRate(440,TABLE_LENGTH,sr)*sr/TABLE_LENGTH-440)<1e-9);
 for(const model of SUSTAINED_MODELS){const p=sustainedProfile(model,110,1,1,3,44100);const f=440*2**((110-69)/12);for(const [i,x] of p.main.entries())if(x!==0)assert(f*(i+1)<44100*.33);for(const [i,x] of p.second.entries())if(x!==0)assert(f*p.secondRatio*(i+1)<44100*.33)}
 let count=0;const c=new SustainedWaveCache({sampleRate:44100,createBuffer(ch,n,sr){assert.equal(ch,1);assert.equal(n,TABLE_LENGTH);assert.equal(sr,44100);return {id:++count,copyToChannel(w){assert.equal(w.length,n)}}}},3);const old=c.get([1]);assert.equal(c.get([1]),old);c.get([.2]);c.get([.3]);c.get([1]);c.get([.4]);assert.equal(c.entries.size,3);assert.equal(c.get([1]),old);assert.notEqual(c.get([.2]).id,2);assert.equal(MAX_SUSTAINED_WAVES,96);
});
test('classic patches preserve legacy envelope/model/program identities and original full patch import',()=>{
 for(const [id,classic,model,old,adsr,program] of [[15,50,'bowed','strings',[.18,.4,.7,.7],48],[16,51,'bowed','strings',[.08,.2,.72,.3],40],[22,52,'sax','reed',[.04,.22,.65,.23],65],[6,53,'drawbar','organ',[.012,.1,.85,.1],16],[7,54,'drawbar','organ',[.01,.12,.9,.12],17]]){assert.equal(VOICES[id].model,model);const patch=resolvePatch(classic);assert.equal(patch.model,old);assert.deepEqual([patch.attack,patch.decay,patch.sustain,patch.release],adsr);assert.equal(voiceProgram(classic),program);assert.equal(voiceProgram(id),program);assert.equal(resolvePatch(id,patch).model,old);assert.deepEqual(importVoicePatch([],voicePatchFile({name:'Original edited voice',voice:id,patch}))[0].patch,resolvePatch(id,patch));assert.equal(patch.velocity,1)}
 assert.equal(resolvePatch(6).velocity,.25);assert.equal(resolvePatch(6,{velocity:.8}).velocity,.8);
 const old=p=>[0,3,28,6,9,11,12,15,15,17,18,22,20,26,24,31][Math.floor(p/8)],special={4:3,24:9,33:12,68:44,71:43};for(let p=0;p<128;p++)assert.equal(gmVoice(p),special[p]??old(p));
});

test('two original flute presets have independently shaped breath and pressure-dependent band-limited tone',()=>{
 for(const color of [0,2]){
  const soft=sustainedProfile('windflute',60,.25,1,color),hard=sustainedProfile('windflute',60,.85,1,color);
  assert(energy(hard)>energy(soft)*2);assert(energy(soft)<.06);assert(energy(hard)<.16);assert(hard.noise>soft.noise);assert(hard.main[0]>Math.abs(hard.main[1])*3);
  const a=sustainedPCM(soft.main),b=sustainedPCM(hard.main);assert(a.every(Number.isFinite)&&b.every(Number.isFinite));assert.notDeepEqual(a,b);
  const coeff=(pcm,h)=>pcm.reduce((sum,x,i)=>sum+x*Math.sin(2*Math.PI*h*i/pcm.length),0)*2/pcm.length;
  assert(Math.abs(coeff(a,1)-soft.main[0])<1e-6);assert(Math.abs(coeff(b,2)-hard.main[1])<1e-6);
  assert(Math.abs(coeff(b,2)/coeff(b,1))>Math.abs(coeff(a,2)/coeff(a,1))*1.35);
  for(const sr of [22050,44100,48000,96000]){const high=sustainedProfile('windflute',110,.85,1,color,sr),f=440*2**((110-69)/12);assert(high.main[0]>0);for(const [i,v] of high.main.entries())if(v)assert(f*(i+1)<sr*.33)}
 }
 const pure=sustainedProfile('windflute',60,.85,1,0),breathy=sustainedProfile('windflute',60,.85,1,2);assert(breathy.noise>pure.noise*2.5);assert.notDeepEqual(pure.main,breathy.main);assert.equal(pure.second.length,0);assert.equal(breathy.second.length,0);
});
test('new flute defaults retain exact previous playable patches at appended classic IDs and leave GM behavior unchanged',()=>{
 for(const [id,classic,model,adsr,program] of [[20,55,'flute',[.04,.13,.8,.16],73],[42,56,'air',[.035,.2,.8,.18],0]]){
  assert.equal(VOICES[id].model,'windflute');const p=resolvePatch(classic);assert.equal(p.model,model);assert.deepEqual([p.attack,p.decay,p.sustain,p.release],adsr);assert.equal(p.color,0);assert.equal(p.cutoff,18000);assert.equal(p.resonance,.707);assert.equal(p.velocity,1);assert.equal(p.vibrato,0);
  assert.equal(voiceProgram(id),program);assert.equal(voiceProgram(classic),program);assert.equal(resolvePatch(id,p).model,model);assert.deepEqual(importVoicePatch([],voicePatchFile({name:'Previous original flute',voice:id,patch:p}))[0].patch,resolvePatch(id,p));
 }
});

test('original brass pressure shapes the focused trumpet and softer ensemble while preserving guarded harmonics',()=>{
 const soft=sustainedProfile('windbrass',60,.25,1,2),ensemble=sustainedProfile('windbrass',60,.85,1,2),gentle=sustainedProfile('windbrass',60,.25,1,3),trumpet=sustainedProfile('windbrass',60,.85,1,3);
 assert(energy(ensemble)>energy(soft)*2.5);assert(energy(trumpet)>energy(gentle)*2.5);assert(energy(trumpet)>energy(ensemble)*1.4);assert.equal(ensemble.second[0],0);assert(ensemble.second.slice(1).some(x=>Math.abs(x)>.01));assert(ensemble.secondCents>0&&ensemble.secondCents<6);assert.equal(trumpet.second.length,0);
 const high=p=>p.main.slice(3).reduce((n,x)=>n+x*x,0)/p.main[0]**2;assert(high(trumpet)>high(gentle)*8);assert(high(ensemble)>high(soft)*8);
 for(const sr of [22050,44100,48000,96000])for(const n of [36,60,84,110])for(const color of [2,3]){const p=sustainedProfile('windbrass',n,1,1,color,sr),f=440*2**((n-69)/12);assert(p.main[0]>0);for(const [i,x] of p.main.entries())if(x)assert(f*(i+1)<sr*.33);for(const [i,x] of p.second.entries())if(x)assert(f*(i+1)*1.01<sr*.33);const pcm=sustainedPCM(p.main);assert(pcm.every(Number.isFinite));assert(Math.abs(pcm.reduce((n,x)=>n+x,0)/pcm.length)<1e-7)}
});
test('brass classic choices preserve original envelopes, model and exact GM program identities',()=>{
 for(const [id,classic,adsr,color,program] of [[18,57,[.06,.2,.6,.22],2,61],[19,58,[.018,.22,.65,.15],3,56]]){assert.equal(VOICES[id].model,'windbrass');const p=resolvePatch(classic);assert.equal(p.model,'brass');assert.deepEqual([p.attack,p.decay,p.sustain,p.release],adsr);assert.equal(p.color,color);assert.equal(p.cutoff,18000);assert.equal(p.resonance,.707);assert.equal(p.velocity,1);assert.equal(voiceProgram(id),program);assert.equal(voiceProgram(classic),program);assert.equal(resolvePatch(id,p).model,'brass');assert.deepEqual(importVoicePatch([],voicePatchFile({name:'Original brass patch',voice:id,patch:p}))[0].patch,resolvePatch(id,p))}
});
test('original single and double reeds have distinct upper bore harmonics and pressure response',()=>{
 const parity=p=>{const even=p.main.filter((_,i)=>i%2===1).reduce((n,x)=>n+x*x,0),odd=p.main.filter((_,i)=>i&&i%2===0).reduce((n,x)=>n+x*x,0);return even/odd};
 for(const color of [1,2]){
  const soft=sustainedProfile('windreed',69,.25,1,color),hard=sustainedProfile('windreed',69,.85,1,color);
  assert(energy(hard)>energy(soft)*3);assert(hard.noise>soft.noise);assert.equal(hard.second.length,0);assert(hard.brightnessHold>hard.brightnessStart);
  assert(color===1?parity(hard)<.2:parity(hard)>1);assert(Math.abs(hard.main[2]/hard.main[0])>.4);
  for(const sr of [22050,44100,48000,96000])for(const n of [36,60,84,110]){const p=sustainedProfile('windreed',n,1,1,color,sr),f=440*2**((n-69)/12);assert(p.main[0]>0);for(const [i,x] of p.main.entries())if(x)assert(f*(i+1)<sr*.33);const pcm=sustainedPCM(p.main);assert(pcm.every(Number.isFinite));assert(Math.abs(pcm.reduce((n,x)=>n+x,0)/pcm.length)<1e-7)}
 }
});
test('reed classic choices preserve legacy envelopes and exact corrected MIDI program identity',()=>{
 for(const [id,classic,adsr,color,program] of [[43,59,[.022,.2,.75,.15],1,71],[44,60,[.023,.2,.75,.16],2,68]]){assert.equal(VOICES[id].model,'windreed');const p=resolvePatch(classic);assert.equal(p.model,'air');assert.deepEqual([p.attack,p.decay,p.sustain,p.release],adsr);assert.equal(p.color,color);assert.equal(p.cutoff,18000);assert.equal(p.resonance,.707);assert.equal(p.velocity,1);assert.equal(voiceProgram(id),program);assert.equal(voiceProgram(classic),program);assert.equal(gmVoice(program),id);assert.deepEqual(importVoicePatch([],voicePatchFile({name:'Original reed patch',voice:id,patch:p}))[0].patch,resolvePatch(id,p))}
});
