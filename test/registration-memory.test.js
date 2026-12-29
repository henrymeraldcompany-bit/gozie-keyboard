import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultRegistrationMemory,currentBank,legacyRegistrations,migrateLegacyRegistrations,validateRegistrationMemory,selectBank,addBank,renameBank,deleteBank,saveSlot,renameSlot,clearSlot,setFreeze,appendSequence,removeSequence,moveSequence,resetSequence,setSequenceWrap,stepSequence,registrationRecall,registrationBankFile,importRegistrationBank,resolveRegistrationReference,registrationReference} from '../src/registration-memory.js';
import {defaultState} from '../src/music.js';
import {emptyProject,validateProject,validateRegistrationSetup} from '../src/project.js';
const setup=(tempo=120,voice=0)=>({...defaultState(),tempo,parts:defaultState().parts.map((p,i)=>i===0?{...p,voice}:p)});
test('legacy registration slots migrate without losing sparse positions or setup values',()=>{
 const old=[setup(90,6),null,setup(110,9)],m=migrateLegacyRegistrations(old);
 assert.equal(m.banks.length,1);assert.equal(currentBank(m).slots.length,10);assert.equal(currentBank(m).slots[2].name,'Registration 3');assert.equal(currentBank(m).slots[1],null);
 assert.deepEqual(legacyRegistrations(m),old);
 const saved=setup(140);const next=saveSlot(m,0,saved);saved.tempo=300;assert.equal(currentBank(next).slots[0].setup.tempo,140);assert.equal(currentBank(m).slots[0].setup.tempo,90);
});
test('up to eight named independent banks, rename/slot edits and safe final-bank guard',()=>{
 let m=saveSlot(defaultRegistrationMemory(),0,setup(100),'Acoustic');m=addBank(m);m=renameBank(m,'Live set');m=saveSlot(m,0,setup(130),'Dance');
 assert.equal(m.activeBank,1);assert.equal(currentBank(m).slots[0].setup.tempo,130);m=selectBank(m,0);assert.equal(currentBank(m).slots[0].name,'Acoustic');
 assert.throws(()=>renameBank(m,'live SET'),/already used/);m=renameSlot(m,0,'Piano');assert.equal(currentBank(m).slots[0].name,'Piano');
 m=selectBank(m,1);m=deleteBank(m);assert.equal(currentBank(m).slots[0].name,'Piano');assert.throws(()=>deleteBank(m),/at least one/);
 while(m.banks.length<8)m=addBank(m);assert.throws(()=>addBank(m),/maximum/);
});
test('sequence supports duplicates, order edits, distinct bank positions, completion and wrap',()=>{
 let m=defaultRegistrationMemory();for(const i of [0,1,2])m=saveSlot(m,i,setup(100+i));
 m=appendSequence(m,2);m=appendSequence(m,0);m=appendSequence(m,2);m=appendSequence(m,1);
 assert.throws(()=>appendSequence(m,3),/Save/);m=moveSequence(m,3,-1);assert.deepEqual(currentBank(m).sequence,[2,0,1,2]);m=removeSequence(m,2);assert.deepEqual(currentBank(m).sequence,[2,0,2]);
 let r=stepSequence(m,1);assert.equal(r.slot,2);r=stepSequence(r.memory,1);assert.equal(r.slot,0);r=stepSequence(r.memory,1);assert.equal(r.slot,2);
 const complete=stepSequence(r.memory,1);assert.equal(complete.status,'complete');assert.equal(complete.slot,null);assert.equal(currentBank(complete.memory).cursor,2);
 const wrap=stepSequence(setSequenceWrap(complete.memory,true),1);assert.equal(wrap.status,'wrapped');assert.equal(currentBank(wrap.memory).cursor,0);
 const backwards=stepSequence(wrap.memory,-1);assert.equal(backwards.slot,2);assert.equal(backwards.status,'wrapped');
 let multi=addBank(backwards.memory);assert.equal(currentBank(multi).cursor,-1);assert.equal(stepSequence(multi,1).status,'empty');multi=selectBank(multi,0);assert.equal(currentBank(multi).cursor,2);
 multi=resetSequence(multi);assert.equal(currentBank(multi).cursor,-1);assert.equal(stepSequence(multi,-1).slot,2);
 multi=clearSlot(multi,2);assert.deepEqual(currentBank(multi).sequence,[0]);assert.equal(currentBank(multi).cursor,-1);assert.equal(currentBank(multi).slots[2],null);
});
test('freeze independently preserves chosen categories but never replaces global voice library',()=>{
 const live=setup(92,6),saved=setup(128,0);
 live.master=.2;live.parts[0].volume=.25;live.parts[0].mix={low:6};live.parts[0].patch={model:'fm'};live.parts[0].patchName='My patch';live.midiPrefs.inputChannel=2;live.loop=[{root:7,type:'major',bass:7}];live.pads={bank:2};live.patchBank=[{name:'Global voice'}];live.transpose=3;live.drumKit.kit='electro';live.custom={0:{kick:[1]}};
 saved.parts[0].patchName='Saved';saved.patchBank=[{name:'Old library'}];saved.parts[0].muted=true;
 const frozen=registrationRecall(live,saved,{enabled:true,categories:['voices','style','accompaniment','midi']});
 assert.equal(frozen.parts[0].voice,6);assert.equal(frozen.parts[0].patchName,'My patch');assert.equal(frozen.drumKit.kit,'electro');assert.equal(frozen.tempo,92);assert.deepEqual(frozen.custom,live.custom);assert.deepEqual(frozen.pads,live.pads);assert.deepEqual(frozen.loop,live.loop);assert.equal(frozen.midiPrefs.inputChannel,2);
 assert.equal(frozen.master,saved.master);assert.equal(frozen.parts[0].muted,true);assert.equal(frozen.transpose,saved.transpose);assert.deepEqual(frozen.patchBank,live.patchBank);
 const mix=registrationRecall(live,saved,{enabled:true,categories:['mixer','keyboard']});assert.equal(mix.master,.2);assert.equal(mix.parts[0].volume,.25);assert.equal(mix.parts[0].mix.low,6);assert.equal(mix.parts[0].voice,0);assert.equal(mix.transpose,3);
 const off=registrationRecall(live,saved,{enabled:false,categories:['style']});assert.equal(off.tempo,128);assert.deepEqual(off.patchBank,live.patchBank);assert.equal(saved.patchBank[0].name,'Old library');
});
test('canonical banks and freeze/sequence settings survive project files, legacy V1 merges only first bank',()=>{
 const p=emptyProject();p.registrations=[setup(97,3),null,setup(120,6)];
 const old=validateProject(p);assert.equal(old.registrationMemory.banks[0].slots[2].setup.tempo,120);
 let m=addBank(old.registrationMemory);m=renameBank(m,'Tour');m=saveSlot(m,0,setup(133,9),'Show');m=appendSequence(m,0);m=stepSequence(m,1).memory;m=setSequenceWrap(m,true);m=setFreeze(m,true,['style','mixer']);
 const full=validateProject({...old,registrationMemory:m});const round=validateProject(JSON.parse(JSON.stringify(full)));assert.deepEqual(round,full);
 assert.equal(round.registrationMemory.activeBank,1);assert.equal(round.registrationMemory.banks[1].cursor,0);assert.equal(round.registrations[2].tempo,120);
 const legacy=validateProject({version:1,settings:old.settings,registrations:[setup(75,4)]},round);assert.equal(legacy.registrationMemory.banks.length,2);assert.equal(legacy.registrationMemory.banks[0].slots[0].setup.tempo,75);assert.equal(legacy.registrationMemory.banks[1].slots[0].name,'Show');assert.equal(legacy.registrationMemory.banks[1].cursor,0);assert.equal(legacy.registrationMemory.freeze.enabled,true);
 const omitted=validateProject({version:1,settings:old.settings},round);assert.deepEqual(omitted.registrationMemory,round.registrationMemory);
});
test('malformed canonical archives reject invalid slots, bank names, freeze categories and sequence references',()=>{
 const p=defaultRegistrationMemory();
 for(const v of [{...p,banks:[]},{...p,activeBank:3},{...p,freeze:{enabled:true,categories:['invalid']}},{...p,banks:[{...p.banks[0],slots:[]}]},{...p,banks:[{...p.banks[0],sequence:[3]}]},{...p,banks:[{...p.banks[0],cursor:0}]},{...p,banks:[p.banks[0],p.banks[0]]}])assert.throws(()=>validateRegistrationMemory(v),/Invalid|unique/);
 assert.throws(()=>saveSlot(p,0,setup(),' '),/name/);
});

test('standalone bank portability preserves exact slot snapshots, fresh IDs, order, wrap, and original bank',()=>{
 let m=renameBank(defaultRegistrationMemory(),'Tour set');m=saveSlot(m,0,setup(93,6),'Verse');m=saveSlot(m,3,setup(117,19),'Chorus');m=appendSequence(appendSequence(appendSequence(m,0),3),0);m=setSequenceWrap(m,true);m=stepSequence(m,1).memory;m=setFreeze(m,true,['keyboard','mixer']);
 const original=JSON.stringify(m),ref=registrationReference(m,0,3),f=registrationBankFile(m,0,[],validateRegistrationSetup);assert.equal(f.format,'gozie-registration-bank');assert.equal(f.bank.cursor,-1);assert.deepEqual(f.bank.sequence,[0,3,0]);assert.equal(f.bank.wrap,true);assert(!Object.hasOwn(f.bank,'id'));assert(!Object.hasOwn(f.bank.slots[3],'id'));assert.deepEqual(f.dependencies,[]);
 for(const k of ['sampleBank','multisampleBank','patchBank','scaleBank','otsOverrides'])assert(!Object.hasOwn(f.bank.slots[0].setup,k));
 const n=importRegistrationBank(m,JSON.parse(JSON.stringify(f)),[],validateRegistrationSetup);assert.equal(n.banks.length,2);assert.equal(n.activeBank,1);assert.equal(currentBank(n).name,'Tour set (2)');assert.equal(currentBank(n).slots[3].setup.tempo,117);assert.equal(currentBank(n).slots[3].setup.parts[0].voice,19);assert.equal(currentBank(n).slots[1],null);assert.deepEqual(currentBank(n).sequence,[0,3,0]);assert.equal(currentBank(n).cursor,-1);assert(n.banks[1].id!==m.banks[0].id&&n.banks[1].slots[3].id!==m.banks[0].slots[3].id);assert.equal(resolveRegistrationReference(n,ref).bankIndex,0);assert.deepEqual(n.freeze,m.freeze);assert.equal(JSON.stringify(m),original);
 let full=n;while(full.banks.length<8)full=addBank(full);assert.throws(()=>importRegistrationBank(full,f,[],validateRegistrationSetup),/maximum/);assert.throws(()=>importRegistrationBank(m,{...f,version:2},[],validateRegistrationSetup),/Invalid GOZIE/);const bad=structuredClone(f);bad.bank.sequence.push(8);assert.throws(()=>importRegistrationBank(m,bad,[],validateRegistrationSetup),/Invalid registration sequence/);assert.equal(JSON.stringify(m),original);
});
test('bank file references only exact local sample dependencies across voices, multi, pad, OTS and style without PCM',async()=>{
 const {defaultSampleMapping,encodeSamplePCM}=await import('../src/sample-instruments.js'),{newMultisample,zoneFromAsset}=await import('../src/multisample.js'),{captureOTS}=await import('../src/ots.js'),{defaultPads}=await import('../src/pads.js'),{assignAudioStyle}=await import('../src/audio-style.js'),{setStyleAudioMapping}=await import('../src/style-creator.js'),{STYLES}=await import('../src/music.js'),{sampleFingerprint}=await import('../src/sample-fingerprint.js');
 const asset=(id,value)=>({id,name:id,frames:16000,rate:8000,pcm:encodeSamplePCM(new Uint8Array(32000).fill(value)),mapping:defaultSampleMapping(id)}),a=asset('original-a',1),b=asset('original-b',2),unused=asset('unused',3);
 const s=setup(120);s.pads=defaultPads();s.sampleBank=[a,b,unused];s.parts[0].sample=a.mapping;s.parts[1].multisample={...newMultisample(),zones:[zoneFromAsset(b)]};s.pads.banks[0][0]={...s.pads.banks[0][0],mode:'audio',events:[],sample:{id:a.id},audioLevel:.5};s.otsSnapshot={factory:0,slots:[captureOTS(s,'Local voices'),null,null,null]};s.custom=setStyleAudioMapping({},STYLES[0],'main0',assignAudioStyle(b,4,.8,4));
 let m=saveSlot(defaultRegistrationMemory(),0,s,'Original local performance');const f=registrationBankFile(m,0,[a,b,unused],validateRegistrationSetup),json=JSON.stringify(f);assert.deepEqual(f.dependencies.map(x=>x.id),[a.id,b.id]);assert.deepEqual(f.dependencies.map(x=>x.fingerprint),[sampleFingerprint(a),sampleFingerprint(b)]);assert(!json.includes('"pcm"')&&!json.includes(unused.id));
 const before=JSON.stringify(m);assert.throws(()=>importRegistrationBank(m,f,[],validateRegistrationSetup),/Missing local sample/);assert.throws(()=>importRegistrationBank(m,f,[asset(a.id,9),b],validateRegistrationSetup),/identity mismatch|Changed local sample/);assert.throws(()=>importRegistrationBank(m,f,[a,asset(b.id,9)],validateRegistrationSetup),/Changed local sample/);
 assert.throws(()=>importRegistrationBank(m,{...f,dependencies:[f.dependencies[0]]},[a,b],validateRegistrationSetup),/identity mismatch/);assert.throws(()=>importRegistrationBank(m,{...f,dependencies:[...f.dependencies,f.dependencies[0]]},[a,b],validateRegistrationSetup),/Invalid registration audio/);assert.throws(()=>registrationBankFile(m,0,[a],validateRegistrationSetup),/Missing local sample/);
 const n=importRegistrationBank(m,f,[a,b],validateRegistrationSetup),got=currentBank(n).slots[0].setup;assert.deepEqual(got.parts[0].sample,a.mapping);assert.deepEqual(got.parts[1].multisample,s.parts[1].multisample);assert.equal(got.pads.banks[0][0].sample.id,a.id);assert.equal(got.otsSnapshot.slots[0].parts[1].multisample.zones[0].sample.id,b.id);assert.equal(got.custom[0].audioSections.main0.sample.id,b.id);assert.equal(JSON.stringify(m),before);
});
