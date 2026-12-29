import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sha256Text,sampleFingerprint} from '../src/sample-fingerprint.js';
import {addWavSample,referencesSample,sampleLabel} from '../src/sample-instruments.js';
import {encodePCM16,planAudioRender} from '../src/wav.js';
import {newMultisample,zoneFromAsset,normalizeMultisample,normalizeMultisampleBank,resolveMultisample,multisampleProblems,saveMultisample,copyMultisample,multisampleFile,importMultisample,MULTISAMPLE_ZONE_LIMIT} from '../src/multisample.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall,saveSlot,defaultRegistrationMemory} from '../src/registration-memory.js';
import {captureOTS,applyOTS,saveOTS} from '../src/ots.js';
import {newSong,sanitizeSong} from '../src/sequencer.js';
const wav=v=>encodePCM16([new Float32Array(8000).fill(v)],8000);
function fixture(){let bank=addWavSample([],wav(.1),{id:'sourceA',name:'Original A',root:69});bank=addWavSample(bank,wav(.2),{id:'sourceB',name:'Original B',root:69});bank=addWavSample(bank,wav(.3),{id:'sourceC',name:'Original C',root:69});const m={...newMultisample(),name:'Fixture instrument'},zones=bank.map(a=>zoneFromAsset(a));Object.assign(zones[0].sample,{low:60,high:72});zones[0].velocityHigh=63;Object.assign(zones[1].sample,{low:60,high:72});zones[1].velocityLow=64;Object.assign(zones[2].sample,{low:73,high:81});const extra=zoneFromAsset(bank[1]);Object.assign(extra.sample,{low:60,high:72});extra.velocityHigh=63;m.zones=[...zones,extra];return {bank,m:normalizeMultisample(m)}}
test('SHA-256 binds canonical local asset PCM/rate/length accurately; mapping/name unrelated',()=>{
 for(const text of ['','abc','a'.repeat(100000)])assert.equal(sha256Text(text),createHash('sha256').update(text).digest('hex'));
 const {bank}=fixture(),a=bank[0],hash=sampleFingerprint(a);assert.equal(hash,createHash('sha256').update(a.rate+':'+a.frames+':'+a.pcm).digest('hex'));assert.equal(sampleFingerprint({...a,name:'Renamed',mapping:{...a.mapping,root:62}}),hash);assert.notEqual(sampleFingerprint({...a,pcm:bank[1].pcm}),hash)
});
test('exact inclusive key/velocity boundaries, ordered priority, per-part cursor round robin and unmapped silence',()=>{
 const {bank,m}=fixture(),r=(n,v,cursor=0,instrument=m)=>resolveMultisample(instrument,bank,n,v/127,cursor);
 assert.equal(r(69,63).asset.id,'sourceA');assert.equal(r(69,64).asset.id,'sourceB');assert.equal(r(72,127).asset.id,'sourceB');assert.equal(r(73,64).asset.id,'sourceC');assert.equal(r(81,1).asset.id,'sourceC');assert.equal(r(59,80).status,'unmapped');assert.equal(r(82,80).status,'unmapped');assert.equal(r(69,0).status,'unmapped');assert.equal(m.zones[2].sample.root,69);
 const rr={...m,mode:'roundRobin'};let a=r(69,40,0,rr),b=r(69,40,a.nextCursor,rr),c=r(69,40,b.nextCursor,rr);assert.deepEqual([a.asset.id,b.asset.id,c.asset.id],['sourceA','sourceB','sourceA']);assert.equal(r(69,40,0,rr).asset.id,'sourceA','independent cursor starts at first zone');assert.equal(r(69,80,3,rr).nextCursor,3);
});
test('missing/changed selected zone never falls through to alternate, portable strict validation and independent copies',()=>{
 const {bank,m}=fixture(),bad=bank.map(a=>a.id==='sourceA'?{...a,pcm:bank[1].pcm}:a);assert.equal(resolveMultisample(m,bad,69,.3).status,'mismatch');assert.equal(resolveMultisample(m,bank.slice(1),69,.3).status,'missing');assert.equal(multisampleProblems(m,bad)[0].index,0);assert.throws(()=>multisampleFile(m,bad));
 let library=saveMultisample([],m,bank);const file=multisampleFile(m,bank);assert(!JSON.stringify(file).includes(bank[0].pcm));assert.throws(()=>importMultisample(library,file,bank.slice(1)));library=importMultisample(library,file,bank);assert.equal(library.length,2);assert.notEqual(library[0].id,library[1].id);assert.notEqual(library[0].name,library[1].name);library=copyMultisample(library,m,bank);assert.equal(library.length,3);
 assert.throws(()=>normalizeMultisample({...m,zones:Array.from({length:MULTISAMPLE_ZONE_LIMIT+1},()=>m.zones[0])}));assert.throws(()=>normalizeMultisample({...m,zones:[{...m.zones[0],velocityLow:70,velocityHigh:20}]}));assert.throws(()=>normalizeMultisample({...m,zones:[{...m.zones[0],sample:{...m.zones[0].sample,low:0}}]}));assert.throws(()=>normalizeMultisampleBank([m,m]));
});
test('project holds PCM/library once, exact independent registration/OTS/track snapshots and missing-safe archive',()=>{
 const {bank,m}=fixture(),p=emptyProject();p.settings.sampleBank=bank;p.settings.multisampleBank=[m];p.settings.parts[0].multisample=m;const {sampleBank,multisampleBank,...setup}=p.settings;p.registrationMemory=saveSlot(defaultRegistrationMemory(),0,setup,'Original cue');p.settings=saveOTS(p.settings,0,captureOTS(p.settings,'Original OTS'));p.sequencer.song.tracks[0]={...p.sequencer.song.tracks[0],override:true,multisample:m};p.sequencer.song.events=[{tick:480,length:120,note:69,velocity:40,channel:0,program:0},{tick:0,length:120,note:69,velocity:40,channel:0,program:0}];
 const raw=JSON.stringify(p);assert.equal(raw.split(bank[0].pcm).length-1,1);const restored=validateProject(JSON.parse(raw));assert.deepEqual(restored.settings.multisampleBank,[m]);assert.deepEqual(restored.settings.parts[0].multisample,m);assert.deepEqual(restored.registrationMemory.banks[0].slots[0].setup.parts[0].multisample,m);assert(!Object.hasOwn(restored.registrationMemory.banks[0].slots[0].setup,'multisampleBank'));assert.deepEqual(restored.sequencer.song.tracks[0].multisample,m);assert.deepEqual(applyOTS(restored.settings,0).parts[0].multisample,m);assert(referencesSample(restored,bank[0].id));
 const current=emptyProject().settings;assert(!registrationRecall(current,restored.settings,{enabled:true,categories:['voices']}).parts[0].multisample);assert.deepEqual(registrationRecall(current,restored.settings,{enabled:false}).parts[0].multisample,m);
 const plan=planAudioRender(restored.sequencer.song,0);assert.deepEqual(plan.events.map(e=>e.when),[.05,.55]);assert(plan.events.every(e=>e.voice===undefined));assert.deepEqual(sanitizeSong(restored.sequencer.song).tracks[0].multisample,m);
 const missing=structuredClone(restored);missing.settings.sampleBank=[];const back=validateProject(missing);assert.equal(resolveMultisample(back.settings.parts[0].multisample,[],69,.4).status,'missing');assert(sampleLabel(back.settings.parts[0],[]).includes('unavailable zone'));
});

test('velocity crossfade has exact constant-sum endpoints, midpoint, key and fail-closed selection',()=>{
 const {bank,m}=fixture(),a={...m.zones[0],velocityHigh:90},b={...m.zones[1],velocityLow:50},x=normalizeMultisample({...m,mode:'velocityBlend',zones:[b,a,m.zones[2]]});
 const r=(v,assets=bank,n=69)=>resolveMultisample(x,assets,n,v/127);
 assert.deepEqual(r(49).layers.map(z=>[z.asset.id,z.weight]),[['sourceA',1]]);
 assert.deepEqual(r(50).layers.map(z=>[z.asset.id,z.weight]),[['sourceA',1]]);
 assert.deepEqual(r(60).layers.map(z=>[z.asset.id,z.weight]),[['sourceA',.75],['sourceB',.25]]);
 assert.deepEqual(r(70).layers.map(z=>[z.asset.id,z.weight]),[['sourceA',.5],['sourceB',.5]]);
 assert.deepEqual(r(90).layers.map(z=>[z.asset.id,z.weight]),[['sourceB',1]]);
 assert.equal(r(70,bank.slice(0,1)).status,'missing');assert.equal(r(50,bank.slice(0,1)).status,'ready');
 assert.equal(r(70,bank,73).layers[0].asset.id,'sourceC');
 assert.throws(()=>normalizeMultisample({...x,zones:[a,{...b,velocityLow:90}]}),/overlapping velocity/);
 assert.throws(()=>normalizeMultisample({...x,zones:[a,{...b,velocityHigh:80}]}),/rising bands/);
 assert.throws(()=>normalizeMultisample({...x,zones:[a,b,{...m.zones[3],velocityLow:60,velocityHigh:110}]}),/three zones/);
 const p=emptyProject();p.settings.sampleBank=bank;p.settings.multisampleBank=[x];p.settings.parts[0].multisample=x;p.sequencer.song.tracks[0]={...p.sequencer.song.tracks[0],override:true,multisample:x};p.registrations=[p.settings];
 assert.equal(validateProject(JSON.parse(JSON.stringify(p))).settings.parts[0].multisample.mode,'velocityBlend');
 assert.equal(validateProject(JSON.parse(JSON.stringify(p))).sequencer.song.tracks[0].multisample.mode,'velocityBlend');
 assert.equal(importMultisample([],multisampleFile(x,bank),bank)[0].mode,'velocityBlend');
});
