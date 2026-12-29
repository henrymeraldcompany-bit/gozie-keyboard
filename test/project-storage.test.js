import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProjectStore,emptyProject,validateProject,STORAGE_KEYS as K} from '../src/project.js';
import {defaultSampleMapping,encodeSamplePCM} from '../src/sample-instruments.js';
import {sampleFingerprint} from '../src/sample-fingerprint.js';
class MemoryStorage{
 constructor({limit=Infinity,deny=()=>false}={}){this.map=new Map();this.writes=[];this.limit=limit;this.deny=deny}
 get length(){return this.map.size}key(i){return [...this.map.keys()][i]??null}
 getItem(k){return this.map.get(k)??null}
 setItem(k,v){v=String(v);if(this.deny(k,v)||[...this.map].reduce((n,[a,b])=>n+(a===k?0:a.length+b.length),k.length+v.length)>this.limit)throw Error('Quota/blocked');this.map.set(k,v);this.writes.push({k,size:v.length})}
 removeItem(k){this.map.delete(k)}
}
const asset=(id='a',v=3)=>({id,name:id,rate:8000,frames:3,pcm:encodeSamplePCM(Uint8Array.of(v,0,v,0,v,0)),mapping:defaultSampleMapping(id)});
const fixture=(assets=[asset()])=>{const p=emptyProject();p.settings.sampleBank=assets;return p};
const legacy=(s,p,rev=1)=>s.setItem(K.legacy,JSON.stringify({rev,project:p}));
const recover=(s,disk=null)=>createProjectStore({storage:s,disk,clock:()=>100,writer:'recover'}).project;
const store=(s,opts={})=>createProjectStore({storage:s,clock:()=>100,writer:'A',deferMs:10000,...opts});
test('continuous edits migrate exact legacy PCM without duplication; rapid reload restores exact final value without IDB',async()=>{
 const s=new MemoryStorage(),p=fixture();legacy(s,p);const a=store(s);for(let i=0;i<50;i++){a.project.settings.master=i/100;assert(await a.save(a.project))}
 assert.equal(s.writes.filter(x=>x.k.startsWith(K.pcm)).length,0);assert.equal(s.writes.filter(x=>x.k===K.journal).length,50);assert.equal(s.writes.filter(x=>x.k===K.legacy).length,1);
 const head=JSON.parse(s.getItem(K.journal));assert(!Object.hasOwn(head.project.settings.sampleBank[0],'pcm'));assert.equal(head.project.settings.sampleBank[0].pcmHash,sampleFingerprint(p.settings.sampleBank[0]));assert.equal(recover(s).settings.master,.49);assert.deepEqual(recover(s).settings.sampleBank,p.settings.sampleBank);
});
test('changed mapping retains immutable PCM key; changed same-ID audio gets new content identity and both remain recoverable',async()=>{
 const s=new MemoryStorage(),a=store(s);a.project.settings.sampleBank=[asset()];assert(await a.save(a.project));const original=sampleFingerprint(a.project.settings.sampleBank[0]);a.project.settings.sampleBank=[{...a.project.settings.sampleBank[0],mapping:{...a.project.settings.sampleBank[0].mapping,level:1.2}}];assert(await a.save(a.project));assert.equal(s.writes.filter(x=>x.k.startsWith(K.pcm)).length,1);
 a.project.settings.sampleBank=[asset('a',9)];assert(await a.save(a.project));assert(s.getItem(K.pcm+original));assert.equal(s.writes.filter(x=>x.k.startsWith(K.pcm)).length,2);assert.deepEqual(recover(s).settings.sampleBank,a.project.settings.sampleBank);
});
test('corrupt/missing blobs recover only exact PCM from independent full copy; mismatched audio cannot replace expected asset',async()=>{
 const s=new MemoryStorage(),p=fixture();legacy(s,p);const a=store(s);a.project.settings.master=.23;assert(await a.save(a.project));const hash=sampleFingerprint(p.settings.sampleBank[0]);s.setItem(K.pcm+hash,asset('a',9).pcm);assert.equal(recover(s).settings.master,.23);assert.deepEqual(recover(s).settings.sampleBank,p.settings.sampleBank);
 s.removeItem(K.pcm+hash);const disk={rev:10,project:p};s.removeItem(K.legacy);assert.equal(recover(s,disk).settings.master,.23);
 const wrong={rev:9,project:fixture([asset('a',9)])};const degraded=createProjectStore({storage:s,disk:wrong});assert(degraded.warning);assert.equal(degraded.project.settings.master,wrong.project.settings.master);assert.deepEqual(degraded.project.settings.sampleBank,wrong.project.settings.sampleBank);
 s.setItem(K.journal,'broken JSON');const recovered=createProjectStore({storage:s,disk});assert(recovered.warning);assert.deepEqual(recovered.project.settings.sampleBank,p.settings.sampleBank);
});
test('quota/blocked blob path uses matching full fallback and then compact changes; no referenced or orphan blobs are evicted',async()=>{
 const s=new MemoryStorage({deny:k=>k.startsWith(K.pcm)}),a=store(s);a.project.settings.sampleBank=[asset()];a.project.settings.master=.21;assert(await a.save(a.project));assert(s.getItem(K.legacy));assert.equal(recover(s).settings.master,.21);
 for(let i=0;i<20;i++){a.project.settings.master=i/100;assert(await a.save(a.project))}assert.equal(s.writes.filter(x=>x.k===K.legacy).length,1);assert.equal(s.writes.filter(x=>x.k===K.journal).length,20);assert.equal(recover(s).settings.master,.19);
});
test('complete mirror failure returns false without replacing old head; IDB-only and staged import fallback preserve semantics',async()=>{
 const s=new MemoryStorage(),p=fixture();legacy(s,p);const a=store(s);s.deny=()=>true;a.project.settings.master=.12;assert.equal(await a.save(a.project),false);assert.deepEqual(recover(s).settings,validateProject(p).settings);
 let disk;const b=store(s,{writeDisk:async x=>{disk=x;return true}});b.project.settings.master=.18;assert(await b.save(b.project,{mirror:false}));assert.equal(recover(s,disk).settings.master,.18);
 const c=store(s,{writeDisk:async()=>{throw Error('IDB failure')}});c.project.settings.master=.28;assert.equal(await c.save(c.project,{mirror:false}),false);assert.deepEqual(recover(s).settings,validateProject(p).settings);
 s.deny=()=>false;assert(await c.save(c.project,{mirror:false}));assert.equal(recover(s).settings.master,.28);
});
test('one active + latest coalescing, ordered immutable snapshots, no stale fallback over newer tab',async()=>{
 const s=new MemoryStorage(),writes=[],releases=[];const a=store(s,{writeDisk:x=>{writes.push(x);return new Promise(resolve=>releases.push(resolve))}});a.project.settings.sampleBank=[asset()];a.project.settings.master=.11;const first=a.save(a.project);assert.equal(writes.length,1);const pending=[];
 for(let i=0;i<40;i++){a.project.settings.master=i/100;pending.push(a.save(a.project))}assert.equal(writes.length,1);assert.equal(writes[0].project.settings.master,.11);assert.equal(s.getItem(K.journal),null,'uncommitted disk candidate must not publish mirror');
 releases.shift()(true);assert(await first);await a.flush();await new Promise(r=>setImmediate(r));const second=a.flush();assert.equal(writes.length,2);assert.equal(writes[1].project.settings.master,.39);releases.shift()(true);await second;assert((await Promise.all(pending)).every(Boolean));assert.equal(recover(s).settings.master,.39);
 const old=store(s,{writer:'old',writeDisk:x=>new Promise(resolve=>releases.push(resolve))});old.project.settings.master=.52;s.deny=()=>true;const rejected=old.save(old.project);assert.equal(releases.length,1);s.deny=()=>false;
 const newest=store(s,{writer:'new',clock:()=>1000});newest.project.settings.master=.87;assert(await newest.save(newest.project));releases.shift()(false);assert.equal(await rejected,false);assert(old.conflict);assert.equal(recover(s).settings.master,.87);
});
test('cross-tab sample replacement and stale edits preserve the newer saved head and original draft',async()=>{
 const s=new MemoryStorage(),a=store(s);a.project.settings.sampleBank=[asset('same',1)];assert(await a.save(a.project));const b=store(s,{writer:'B'});b.project.settings.sampleBank=[asset('same',2)];assert(await b.save(b.project));assert.deepEqual(recover(s).settings.sampleBank,b.project.settings.sampleBank);
 const count=s.writes.length;assert(await a.flushAll());assert.equal(s.writes.length,count,'clean reopening must not make a fresh save');
 a.project.settings.master=.33;assert.equal(await a.save(a.project),false);assert(a.conflict);assert.equal(await a.flushAll(),false);assert.deepEqual(recover(s).settings.sampleBank,b.project.settings.sampleBank);assert.equal(a.project.settings.master,.33);assert.equal(s.writes.filter(x=>x.k.startsWith(K.pcm)).length,2);assert.equal(s.writes.length,count);
});
test('authoritative disk-only compare and swap refuses concurrent stale base even with no mirror',async()=>{
 const s=new MemoryStorage({deny:()=>true});let disk=null;const opts={writeDisk:async(entry,base)=>{if(disk&&disk.rev>(base?.rev||0))return 'conflict';disk=entry;return true},readDisk:async()=>disk};
 const a=store(s,opts),b=store(s,{...opts,writer:'B'});b.project.settings.master=.77;assert(await b.save(b.project));a.project.settings.master=.33;assert.equal(await a.save(a.project),false);assert(a.conflict);assert.equal(disk.project.settings.master,.77);assert.equal(a.project.settings.master,.33);
 const c=store(s,{...opts,writer:'C',disk});c.project.settings.master=.55;assert(await c.save(c.project));assert.equal(disk.project.settings.master,.55);
});
test('near-quota migration does not allocate duplicate legacy PCM; newer atomic full fallback supersedes old compact pointer',async()=>{
 const large={...asset(),frames:30000,pcm:encodeSamplePCM(new Uint8Array(60000).fill(7))},p=fixture([large]),s=new MemoryStorage();legacy(s,p);s.limit=s.getItem(K.legacy).length+K.legacy.length+18000;const a=store(s);a.project.settings.master=.29;assert(await a.save(a.project));assert.equal(s.writes.filter(x=>x.k.startsWith(K.pcm)).length,0);assert.equal(recover(s).settings.master,.29);assert.deepEqual(recover(s).settings.sampleBank,[large]);
 // Changed audio requires an atomic full fallback if both additional blob and new
 // compact metadata writes cannot be allocated. The old compact pointer is older.
 const replacement={...large,pcm:encodeSamplePCM(new Uint8Array(60000).fill(9))};s.deny=k=>k.startsWith(K.pcm)||k===K.journal;a.project.settings.sampleBank=[replacement];a.project.settings.master=.59;assert(await a.save(a.project));assert.equal(recover(s).settings.master,.59);assert.deepEqual(recover(s).settings.sampleBank,[replacement]);assert(JSON.parse(s.getItem(K.legacy)).rev>JSON.parse(s.getItem(K.journal)).rev);
 s.deny=k=>k.startsWith(K.pcm);a.project.settings.master=.69;assert(await a.save(a.project));assert.equal(recover(s).settings.master,.69);assert.deepEqual(recover(s).settings.sampleBank,[replacement]);
});
test('continuous fader edits coalesce between authoritative commits and explicit drain saves latest',async()=>{
 const s=new MemoryStorage(),writes=[];const a=store(s,{writeDisk:async x=>{writes.push(x);return true}});
 a.project.settings.master=.2;assert(await a.save(a.project,{coalesce:true}));const pending=[];
 for(let i=0;i<40;i++){a.project.settings.master=i/100;pending.push(a.save(a.project,{coalesce:true}))}
 assert.equal(writes.length,1);assert(a.pending);assert.equal(recover(s).settings.master,.2);assert(await a.flushAll());assert((await Promise.all(pending)).every(Boolean));assert.equal(writes.length,2);assert.equal(recover(s).settings.master,.39);assert(!a.pending);
});
