import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DRUM_KITS,DRUM_NOTES,makeDrumPCM,makeClassicDrumPCM,drumVelocityLayer,drumBufferKey,defaultDrumSetup,normalizeDrumSetup,drumName,drumEdit,mapDrumNote} from '../src/drums.js';
import {emptyProject,validateProject} from '../src/project.js';
const hash=b=>createHash('sha256').update(new Uint8Array(b.buffer,b.byteOffset,b.byteLength)).digest('hex');
const rms=b=>Math.sqrt(b.reduce((sum,x)=>sum+x*x,0)/b.length);
test('all 47 GM percussion identities produce distinct bounded original waveforms',()=>{
 assert.deepEqual(DRUM_NOTES.map(x=>x.note),Array.from({length:47},(_,i)=>35+i));assert.equal(new Set(DRUM_NOTES.map(x=>x.name)).size,47);
 const hashes=new Set();
 for(const {note} of DRUM_NOTES){
  const wave=makeDrumPCM(note,'studio',16000);
  assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<=.9));assert(rms(wave)>.012,drumName(note));
  assert.equal(wave[0],0);assert.equal(wave.at(-1),0);hashes.add(hash(wave));
 }
 assert.equal(hashes.size,47);
 assert(makeDrumPCM(46).length>makeDrumPCM(42).length*4,'open hat should ring longer');
 assert(makeDrumPCM(81).length>makeDrumPCM(80).length*4,'open triangle should ring longer');
 assert.equal(mapDrumNote(36),36);assert(mapDrumNote(0)>=35&&mapDrumNote(127)<=81);
});
test('each kit has materially different sound and decay on the same instruments, reproducible locally',()=>{
 assert.equal(DRUM_KITS.length,4);
 for(const note of [36,38,42,49,60,69,81]){
  const waves=DRUM_KITS.map(k=>makeDrumPCM(note,k.id,16000));
  assert.equal(new Set(waves.map(hash)).size,4);
  assert(new Set(waves.map(w=>w.length)).size>=3);
  assert(waves.every(w=>rms(w)>.012));
  assert.equal(hash(waves[0]),hash(makeDrumPCM(note,'studio',16000)));
 }
 assert.throws(()=>makeDrumPCM(36,'studio',0),/sample rate/);
});
test('drum setup has finite bounded per-note edits and independent defaults',()=>{
 const setup=normalizeDrumSetup({kit:'electro',edits:{36:{level:0,tune:99},38:{level:3,tune:-25},40:{level:NaN,tune:Infinity},42:{level:1,tune:0},82:{level:0},'036':{level:.8}}});
 assert.deepEqual(setup,{kit:'electro',edits:{36:{level:0,tune:12},38:{level:1.5,tune:-12}}});
 assert.deepEqual(drumEdit(setup,42),{level:1,tune:0});
 assert.deepEqual(normalizeDrumSetup({kit:'invalid',edits:null}),defaultDrumSetup());
 const a=defaultDrumSetup();a.edits[36]={level:0,tune:0};assert.deepEqual(defaultDrumSetup().edits,{});
});
test('kit and per-note edits round-trip through project, registration and playlist, preserving omitted legacy values',()=>{
 const p=emptyProject();p.settings.drumKit={kit:'world',edits:{36:{level:.85,tune:-4.5},42:{level:.4,tune:1}}};p.registrations=[p.settings];p.playlist=[{name:'Kit test',setup:p.settings}];
 const next=validateProject(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(next.settings.drumKit,p.settings.drumKit);
 assert.deepEqual(next.registrations[0].drumKit,p.settings.drumKit);assert.deepEqual(next.playlist[0].setup.drumKit,p.settings.drumKit);
 const old={...p.settings};delete old.drumKit;
 assert.deepEqual(validateProject({version:1,settings:old},next).settings.drumKit,p.settings.drumKit);
 assert.deepEqual(validateProject({...p,settings:old}).settings.drumKit,defaultDrumSetup());
});
test('Classic original PCM stays exactly reproducible, unchanged families retain exact waveform',()=>{
 const old=[
  [36,'studio','255baa0a42dcecd2ed72de81bc529e0adb3bc6792214d2eabf67d3f04ca1e4da'],
  [38,'studio','a5e93bd910cd721f5632aba6c4b89941095bc012c66146221775146cac84ccc3'],
  [42,'studio','b4351be3b71e774a433f5f2efac19ef6120f39446dfcaa65aa1e93a93747c2d6'],
  [46,'electro','c761c7f2f6312a6f2fbc4fc1187d6e97cbd9196071c15684177eec7542ab2325'],
  [50,'brush','cc74e28defa53403e81ef20c5181296f8a5b8c1a4d196a23192c2e53947c8db9'],
  [49,'world','71fb221abdd8cd815b48d3383a26a9f2742c77f92ac2820154ff17fd7edafe57']
 ];
 for(const [n,k,h] of old){assert.equal(hash(makeClassicDrumPCM(n,k,16000)),h);assert.equal(hash(makeDrumPCM(n,k,16000,.1,'classic')),h);assert.equal(hash(makeDrumPCM(n,k,16000,1,'classic')),h)}
 const changed=[35,36,38,40,41,42,43,44,45,46,47,48,50];
 for(const note of DRUM_NOTES.map(x=>x.note).filter(n=>!changed.includes(n))){assert.equal(hash(makeDrumPCM(note,'studio',16000,.25)),hash(makeClassicDrumPCM(note,'studio',16000)));assert.equal(drumBufferKey(note,'studio',.25),drumBufferKey(note,'studio',1))}
});
test('velocity shapes actual original drum attack spectrum and controlled energy without merely amplifying samples',()=>{
 const sr=44100,changed=[35,36,38,40,41,42,43,44,45,46,47,48,50],ratio=(b,cut)=>{let l=0;const a=1-Math.exp(-2*Math.PI*cut/sr),x=b.slice(0,Math.min(1764,b.length));return rms(x.map(v=>{l+=a*(v-l);return v-l}))/rms(x)};
 for(const n of changed){const soft=makeDrumPCM(n,'studio',sr,.25),hard=makeDrumPCM(n,'studio',sr,1),cut=[42,44,46].includes(n)?4000:1000;
  assert(ratio(hard,cut)>ratio(soft,cut)*1.04,'harder strike brighter '+n);
  assert(Math.abs(rms(hard)/rms(soft)-1)<.005,'layer shape, not volume '+n);assert.notEqual(hash(soft),hash(hard));assert.equal(hash(hard),hash(makeDrumPCM(n,'studio',sr,1)));
  assert.equal(hard[0],0);assert.equal(hard.at(-1),0);assert(rms(hard.slice(Math.floor(hard.length*.6)))<.10*rms(hard.slice(0,Math.floor(hard.length*.2))));
 }
 for(const n of [42,44])assert(makeDrumPCM(n,'studio',sr,1).length<.13*sr);
 const open=makeDrumPCM(46,'studio',sr,1);assert(rms(open.slice(Math.floor(sr*.12),Math.floor(sr*.22)))>.01);
 assert.equal(drumVelocityLayer(36,.24),1);assert.equal(drumVelocityLayer(36,.3),1);assert.equal(drumBufferKey(36,'studio',.24),drumBufferKey(36,'studio',.30));assert.notEqual(drumBufferKey(36,'studio',.24),drumBufferKey(36,'studio',1));assert.equal(drumVelocityLayer(36,1,'classic'),-1);
});
test('five deterministic velocity layers across four kits and sample rates are bounded, level-stable and retain model setup',()=>{
 const changed=[35,36,38,40,41,42,43,44,45,46,47,48,50];
 for(const sr of [8000,16000,44100,48000,96000,192000])for(const k of DRUM_KITS)for(const n of changed){
  let prior=0;for(let layer=0;layer<=4;layer++){const wave=makeDrumPCM(n,k.id,sr,layer/4),r=rms(wave);
   assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<=.900001));assert(r>.012);assert(r>=prior*.995,'layer RMS does not drop with velocity '+[sr,k.id,n,layer]);prior=r;
  }
 }
 const p=emptyProject();p.settings.drumKit={kit:'electro',edits:{36:{level:.8,tune:3}},model:'classic'};p.registrations=[p.settings];p.playlist=[{name:'Classic setup',setup:p.settings}];const result=validateProject(JSON.parse(JSON.stringify(p)));for(const s of [result.settings,result.registrations[0],result.playlist[0].setup])assert.deepEqual(s.drumKit,p.settings.drumKit);
 assert.equal(normalizeDrumSetup({...p.settings.drumKit,model:'expressive'}).model,undefined);assert.equal(normalizeDrumSetup({...p.settings.drumKit,model:'invalid'}).model,undefined);
});
