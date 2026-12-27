import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DRUM_KITS,DRUM_NOTES,makeDrumPCM,defaultDrumSetup,normalizeDrumSetup,drumName,drumEdit,mapDrumNote} from '../src/drums.js';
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
