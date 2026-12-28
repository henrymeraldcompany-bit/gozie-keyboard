import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultRegistrationMemory,validateRegistrationMemory,saveSlot,renameSlot,renameBank,addBank,selectBank,deleteBank,clearSlot,registrationReference,resolveRegistrationReference,registrationReferences,migrateLegacyRegistrations} from '../src/registration-memory.js';
import {defaultSetlists,normalizeSetlists,activeSetlist,selectedSetlistEntry,addSetlist,renameSetlist,deleteSetlist,selectSetlist,addSetlistEntry,selectSetlistEntry,editSetlistEntry,relinkSetlistEntry,removeSetlistEntry,moveSetlistEntry,stepSetlist,searchSetlist,setlistFile,importSetlistFile,SETLIST_LIMIT,SETLIST_ENTRY_LIMIT} from '../src/setlists.js';
import {defaultState} from '../src/music.js';
import {emptyProject,validateProject} from '../src/project.js';
const setup=tempo=>({...defaultState(),tempo});
function fixture(){let memory=saveSlot(defaultRegistrationMemory(),0,setup(90),'Sound A');memory=renameBank(memory,'Opening');const a=registrationReference(memory,0,0);memory=addBank(memory);memory=renameBank(memory,'Finale');memory=saveSlot(memory,0,setup(130),'Sound A');const b=registrationReference(memory,1,0);let sets=addSetlist(defaultSetlists(),'Original stage');sets=addSetlistEntry(sets,memory,a,'Warm up','First cue');sets=addSetlistEntry(sets,memory,b,'Final cue','Louder');return {memory,sets,a,b}}
test('legacy banks/slots migrate unique stable identities; rename and overwrite keep exact references',()=>{
 const legacy={banks:[{name:'Old',slots:[{name:'Old slot',setup:setup(99)},...Array(9).fill(null)],sequence:[0],cursor:0,wrap:false}],activeBank:0,freeze:{enabled:false,categories:[]}},m=validateRegistrationMemory(legacy),ref=registrationReference(m,0,0);
 assert(ref.bankId&&ref.slotId);assert.deepEqual(validateRegistrationMemory(JSON.parse(JSON.stringify(m))),m);assert.equal(resolveRegistrationReference(m,ref).slot.setup.tempo,99);
 const renamed=renameSlot(renameBank(m,'Renamed'),0,'Different');assert.deepEqual(registrationReference(renamed,0,0),ref);const replaced=saveSlot(renamed,0,setup(120),'Updated');assert.deepEqual(registrationReference(replaced,0,0),ref);assert.equal(resolveRegistrationReference(replaced,ref).slot.setup.tempo,120);
 const cleared=clearSlot(replaced,0),newSlot=saveSlot(cleared,0,setup(150),'Updated');assert.notEqual(registrationReference(newSlot,0,0).slotId,ref.slotId);assert.equal(resolveRegistrationReference(newSlot,ref).status,'missing-slot');
 const invalid={...m,banks:[m.banks[0],{...m.banks[0],name:'Other'}]};assert.throws(()=>validateRegistrationMemory(invalid),/identities/);
});
test('bank deletion/reorder and reused names cannot retarget an existing stable reference',()=>{
 let {memory,a,b}=fixture();assert.equal(resolveRegistrationReference(memory,a).slot.setup.tempo,90);assert.equal(resolveRegistrationReference(memory,b).slot.setup.tempo,130);
 memory=selectBank(memory,0);memory=deleteBank(memory);const resolved=resolveRegistrationReference(memory,b);assert.equal(resolved.bankIndex,0);assert.equal(resolved.slot.setup.tempo,130);assert.equal(resolveRegistrationReference(memory,a).status,'missing-bank');
 memory=addBank(memory);memory=renameBank(memory,'Opening');memory=saveSlot(memory,0,setup(170),'Sound A');assert.equal(resolveRegistrationReference(memory,a).status,'missing-bank');assert.equal(registrationReferences(memory).length,2);
});
test('named stage lists, duplicate linked performances, selection/order/search and explicit navigation',()=>{
 let {memory,sets,a,b}=fixture();const [first,second]=activeSetlist(sets).entries;assert.equal(selectedSetlistEntry(sets).id,first.id);
 sets=addSetlistEntry(sets,memory,a,'Repeat','Encore cue');const third=activeSetlist(sets).entries[2];assert.notEqual(first.id,third.id);
 sets=moveSetlistEntry(sets,third.id,-1);assert.deepEqual(activeSetlist(sets).entries.map(e=>e.title),['Warm up','Repeat','Final cue']);assert.equal(selectedSetlistEntry(sets).id,first.id);
 assert.deepEqual(searchSetlist(sets,memory,'encore').map(x=>x.entry.id),[third.id]);assert.deepEqual(searchSetlist(sets,memory,'finale').map(x=>x.entry.id),[second.id]);assert.equal(selectedSetlistEntry(sets).id,first.id);
 sets=stepSetlist(sets,1).state;assert.equal(selectedSetlistEntry(sets).id,third.id);sets=stepSetlist(sets,1).state;assert.equal(selectedSetlistEntry(sets).id,second.id);assert.equal(stepSetlist(sets,1).status,'complete');assert.equal(stepSetlist(sets,-1).status,'selected');
 sets=editSetlistEntry(sets,second.id,'Ending','Quiet cue');assert.equal(selectedSetlistEntry(sets).title,'Ending');assert.deepEqual(selectedSetlistEntry(sets).ref,b);
 sets=removeSetlistEntry(sets,second.id);assert.equal(selectedSetlistEntry(sets).id,third.id);const originalId=activeSetlist(sets).id;sets=addSetlist(sets,'Second list');assert.equal(activeSetlist(sets).entries.length,0);sets=renameSetlist(sets,'Second show');assert.throws(()=>renameSetlist(sets,'Original stage'),/already/);sets=selectSetlist(sets,originalId);assert.equal(activeSetlist(sets).entries.length,2);sets=deleteSetlist(sets);assert.equal(activeSetlist(sets).name,'Second show');
});
test('stale refs remain missing through search and portable import; only explicit relink resolves them',()=>{
 let {memory,sets,b}=fixture();const first=selectedSetlistEntry(sets);memory=selectBank(memory,0);memory=clearSlot(memory,0);memory=saveSlot(memory,0,setup(180),'Sound A');
 assert.equal(searchSetlist(sets,memory,'missing')[0].entry.id,first.id);assert.equal(resolveRegistrationReference(memory,first.ref).status,'missing-slot');
 const file=setlistFile(sets);assert(!JSON.stringify(file).includes('"setup"'));const imported=importSetlistFile(sets,file);assert.equal(activeSetlist(imported).name,'Original stage (2)');assert.notEqual(activeSetlist(imported).id,activeSetlist(sets).id);assert.notEqual(selectedSetlistEntry(imported).id,first.id);assert.deepEqual(selectedSetlistEntry(imported).ref,first.ref);
 const unrelated=saveSlot(defaultRegistrationMemory(),0,setup(50),'Sound A');assert.equal(resolveRegistrationReference(unrelated,selectedSetlistEntry(imported).ref).status,'missing-bank');
 sets=relinkSetlistEntry(sets,first.id,memory,b);assert.equal(selectedSetlistEntry(sets).title,first.title);assert.equal(selectedSetlistEntry(sets).notes,first.notes);assert.equal(resolveRegistrationReference(memory,selectedSetlistEntry(sets).ref).slot.setup.tempo,130);
});
test('project roundtrip persists identities/setlists separately from legacy snapshots; V1 replacement invalidates only replaced slots',()=>{
 const {memory,sets,a,b}=fixture(),p=emptyProject();p.registrationMemory=memory;p.setlists=sets;p.playlist=[{name:'Legacy snapshot',setup:setup(77)}];
 const valid=validateProject(p),round=validateProject(JSON.parse(JSON.stringify(valid)));assert.deepEqual(round,valid);assert.equal(round.playlist[0].setup.tempo,77);assert.deepEqual(round.setlists,sets);assert.equal(resolveRegistrationReference(round.registrationMemory,a).status,'ready');assert.equal(resolveRegistrationReference(round.registrationMemory,b).status,'ready');
 const legacy=validateProject({version:1,settings:p.settings,registrations:[setup(115)]},round);assert.deepEqual(legacy.setlists,sets);assert.equal(resolveRegistrationReference(legacy.registrationMemory,a).status,'missing-slot');assert.equal(resolveRegistrationReference(legacy.registrationMemory,b).status,'ready');
 const omitted=validateProject({version:1,settings:p.settings},round);assert.deepEqual(omitted.setlists,sets);assert.deepEqual(omitted.registrationMemory,round.registrationMemory);
 const old=emptyProject();delete old.setlists;assert.deepEqual(validateProject(old).setlists,defaultSetlists());
});
test('library limits and malformed identities/refs reject non-destructively; stale structurally valid refs allowed',()=>{
 const {memory,sets}=fixture(),before=JSON.stringify(sets),l=activeSetlist(sets),e=l.entries[0];
 for(const invalid of [{...sets,activeId:'missing'},{...sets,lists:[{...l,entries:[e,e]}]},{...sets,lists:[{...l,entries:[{...e,ref:{bankId:'bad id',slotId:'slot'}}]}]},{...sets,lists:[{...l,entries:[{...e,notes:'a'.repeat(401)}]}]}])assert.throws(()=>normalizeSetlists(invalid));
 assert.equal(JSON.stringify(sets),before);assert.throws(()=>addSetlistEntry(sets,memory,{bankId:'missing',slotId:'slot'},'Bad',''),/existing/);
 let full=sets;for(let i=sets.lists.length;i<SETLIST_LIMIT;i++)full=addSetlist(full,'List '+i);assert.throws(()=>addSetlist(full,'Too many'),/maximum/);
 let entries=sets;for(let i=l.entries.length;i<SETLIST_ENTRY_LIMIT;i++)entries=addSetlistEntry(entries,memory,e.ref,'Entry '+i);assert.throws(()=>addSetlistEntry(entries,memory,e.ref,'Extra'),/full/);
});
