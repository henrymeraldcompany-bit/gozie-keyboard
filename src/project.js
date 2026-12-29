import {normalizeKeyTouchMode,normalizeKeyTouchCurve,normalizeKeyFixedVelocity} from './keybed-input.js?v=69';
import {sampleFingerprint} from './sample-fingerprint.js?v=69';
import {normalizeMultisample,normalizeMultisampleBank} from './multisample.js?v=69';
import {normalizeKeyboardFX} from './keyboard-effects.js?v=69';
import {defaultSetlists,normalizeSetlists} from './setlists.js?v=69';
import {normalizeSampleBank,normalizeSampleMapping} from './sample-instruments.js?v=69';
import {defaultState,STYLES,VOICES,CHORD_TYPES,makeChord} from './music.js?v=69';
import {normalizePatchBank,resolvePatch,resolveMix} from './voice-editor.js?v=69';
import {newSong,sanitizeSong,MAX_TICK} from './sequencer.js?v=69';
import {normalizeLoopChord} from './chord-loop.js?v=69';
import {normalizePads} from './pads.js?v=69';
import {normalizeDrumSetup} from './drums.js?v=69';
import {normalizeCustomStyles} from './style-creator.js?v=69';
import {normalizeMidiPrefs} from './midi-routing.js?v=69';
import {defaultRegistrationMemory,migrateLegacyRegistrations,validateRegistrationMemory,legacyRegistrations} from './registration-memory.js?v=69';
import {normalizeVocalPrefs} from './vocal.js?v=69';
import {validateUserStyle,normalizeUserStyles} from './user-styles.js?v=69';
import {normalizeScale,normalizeScaleBank} from './scale-tuning.js?v=69';
import {normalizeDeckPrefs} from './audio-decks.js?v=69';
import {normalizeOTSOverrides,normalizeOTSSnapshot} from './ots.js?v=69';
import {resolveCompressor,resolveMasterFX,resolveModInsert} from './dynamics-insert.js?v=69';
import {resolveExpression} from './performance-expression.js?v=69';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x),own=(x,k)=>Object.hasOwn(x,k),num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
const require=(test,label)=>{if(!test)throw Error('Invalid '+label)};
const arr=(v,max,label)=>{require(Array.isArray(v)&&v.length<=max,label);return v};
const name=(v,max)=>{require(typeof v==='string'&&v.trim().length>0&&v.length<=max,'name');return v.trim()};
const copy=x=>JSON.parse(JSON.stringify(x));
function chords(x){return arr(x,32,'chord sequence').map(c=>{require(object(c)&&int(c.root,0,11)&&own(CHORD_TYPES,c.type)&&int(c.bass??c.root,0,11),'chord');return normalizeLoopChord(c)})}
function setup(x,priorBank=[],priorPads,priorDrums,priorCustom={},priorMidi,priorVocal,priorScaleBank=[],priorDeckPrefs,priorOTS={}){
 require(object(x),'settings');const d=defaultState();delete d.multisampleBank;
 require(Array.isArray(x.parts)&&x.parts.length===10,'parts');
 d.parts=x.parts.map((p,i)=>{require(object(p)&&int(p.voice,0,VOICES.length-1)&&num(p.volume,0,1)&&num(p.pan,-1,1),'part');const out={...d.parts[i],voice:p.voice,volume:p.volume,pan:p.pan};for(const k of ['enabled','muted','solo'])if(own(p,k)){require(typeof p[k]==='boolean',k);out[k]=p[k]}if(own(p,'octave')){require(int(p.octave,-4,4),'octave');out.octave=p.octave}if(p.patch)out.patch=resolvePatch(p.voice,p.patch);if(p.patchName)out.patchName=name(p.patchName,48);if(p.mix)out.mix=resolveMix(p.mix);if(own(p,'compressor'))out.compressor=resolveCompressor(p.compressor);if(own(p,'modInsert'))out.modInsert=resolveModInsert(p.modInsert);if(own(p,'expression'))out.expression=resolveExpression(p.expression);if(own(p,'sample')){require(i!==4&&i!==9&&!own(p,'multisample'),'sample part');out.sample=normalizeSampleMapping(p.sample)}if(own(p,'multisample')){require(i!==4&&i!==9,'multisample part');out.multisample=normalizeMultisample(p.multisample)}return out});
 const bounds={style:[0,STYLES.length-1],tempo:[20,300],variation:[0,3],master:[0,1],reverb:[0,1],delay:[0,1],transpose:[-12,12],octave:[-3,3],tune:[415,467],split:[0,127],dynamics:[0,1]};
 for(const [k,[lo,hi]] of Object.entries(bounds))if(own(x,k)){require(num(x[k],lo,hi)&&(!['style','variation','transpose','octave','split'].includes(k)||Number.isInteger(x[k])),k);d[k]=x[k]}
 for(const k of ['splitEnabled','acmp','sustain','harmony','arpeggio','mono','metro','autoFill','touchAftertouch'])if(own(x,k)){require(typeof x[k]==='boolean',k);d[k]=x[k]}
 d.keyTouchMode=normalizeKeyTouchMode(x.keyTouchMode);d.keyTouchCurve=normalizeKeyTouchCurve(x.keyTouchCurve);d.keyFixedVelocity=normalizeKeyFixedVelocity(x.keyFixedVelocity);
 if(own(x,'fingering')){require(['fingered','strict','single','onbass','full'].includes(x.fingering),'fingering');d.fingering=x.fingering}
 if(own(x,'loop'))d.loop=chords(x.loop);
 if(own(x,'userStyle')&&x.userStyle!==null){d.userStyle=validateUserStyle(x.userStyle,STYLES);d.style=d.userStyle.sourceFactory}
 d.custom=normalizeCustomStyles(own(x,'custom')?x.custom:priorCustom,STYLES);
 if(own(x,'patchBank')){require(Array.isArray(x.patchBank)&&x.patchBank.length<=32,'voice bank');const bank=normalizePatchBank(x.patchBank);require(bank.length===x.patchBank.length,'voice bank entry');d.patchBank=bank}else d.patchBank=copy(priorBank);
 d.keyboardFX=normalizeKeyboardFX(x.keyboardFX);d.pads=normalizePads(own(x,"pads")?x.pads:priorPads);d.drumKit=normalizeDrumSetup(own(x,"drumKit")?x.drumKit:priorDrums);d.midiPrefs=normalizeMidiPrefs(own(x,"midiPrefs")?x.midiPrefs:priorMidi);d.vocalPrefs=normalizeVocalPrefs(own(x,"vocalPrefs")?x.vocalPrefs:priorVocal);d.scale=normalizeScale(x.scale);d.scaleBank=normalizeScaleBank(own(x,'scaleBank')?x.scaleBank:priorScaleBank);d.deckPrefs=normalizeDeckPrefs(own(x,'deckPrefs')?x.deckPrefs:priorDeckPrefs);d.masterFX=resolveMasterFX(x.masterFX);d.otsOverrides=normalizeOTSOverrides(own(x,'otsOverrides')?x.otsOverrides:priorOTS);d.otsSnapshot=normalizeOTSSnapshot(x.otsSnapshot);if(d.otsSnapshot?.factory!==d.style)d.otsSnapshot=null;if(own(x,'otsLink')){require(typeof x.otsLink==='boolean','OTS link');d.otsLink=x.otsLink}return d;
}
export function validateRegistrationSetup(raw){return setup(raw)}
function recordings(v){return arr(v,20,'recordings').map(s=>{require(object(s)&&num(s.tempo,20,300),'recording');return {name:name(s.name,100),tempo:s.tempo,events:arr(s.events,20000,'recorded notes').map(e=>{require(object(e)&&num(e.start,0,86400)&&num(e.duration,.001,86400)&&int(e.note,0,127)&&num(e.velocity,0,1)&&int(e.channel,0,15)&&int(e.part??e.channel,0,9),'recorded note');return {start:e.start,duration:e.duration,note:e.note,velocity:e.velocity,channel:e.channel,part:e.part??e.channel}})}})}
function sequence(v){require(object(v),'sequencer');const strict=s=>{require(object(s)&&Array.isArray(s.tempos)&&s.tempos.every(t=>object(t)&&int(t.tick,0,MAX_TICK)&&int(t.us,100000,6000000)),'tempo map');return sanitizeSong(s)};return {song:strict(v.song),library:arr(v.library,8,'sequence library').map(strict)}}
export function emptyProject(){return {version:2,settings:{...defaultState(),patchBank:[]},registrations:[],userStyles:[],songs:[],chordBanks:[],playlist:[],setlists:defaultSetlists(),sequencer:{song:newSong(),library:[]}}}
export function validateProject(raw,existing=emptyProject()){
 require(object(raw)&&(raw.version===1||raw.version===2),'project version');require(object(raw.settings),'settings');
 const current=raw.version===1?existing:emptyProject();
 const field=(k,fn)=>{if(own(raw,k))return fn(raw[k]);require(raw.version===1,k);return copy(current[k])};
 const priorMemory=current.registrationMemory??migrateLegacyRegistrations(current.registrations||[],defaultRegistrationMemory());
 let registrationMemory;
 if(own(raw,'registrationMemory'))registrationMemory=validateRegistrationMemory(raw.registrationMemory,x=>setup(x));
 else if(own(raw,'registrations')){
  const legacy=arr(raw.registrations,10,'registrations').map(x=>x==null?null:setup(x));
  registrationMemory=migrateLegacyRegistrations(legacy,raw.version===1?priorMemory:defaultRegistrationMemory());
 }else {require(raw.version===1,'registrations');registrationMemory=copy(priorMemory)}
 const settings=setup(raw.settings,current.settings.patchBank,current.settings.pads,current.settings.drumKit,current.settings.custom,current.settings.midiPrefs,current.settings.vocalPrefs,current.settings.scaleBank,current.settings.deckPrefs,current.settings.otsOverrides);settings.sampleBank=normalizeSampleBank(own(raw.settings,'sampleBank')?raw.settings.sampleBank:raw.version===1?(current.settings.sampleBank||[]):[]);settings.multisampleBank=normalizeMultisampleBank(own(raw.settings,'multisampleBank')?raw.settings.multisampleBank:raw.version===1?(current.settings.multisampleBank||[]):[]);
 return {version:2,settings,registrationMemory,registrations:legacyRegistrations(registrationMemory),setlists:normalizeSetlists(own(raw,'setlists')?raw.setlists:raw.version===1?(current.setlists||defaultSetlists()):defaultSetlists()),userStyles:normalizeUserStyles(own(raw,'userStyles')?raw.userStyles:raw.version===1?(current.userStyles||[]):[],STYLES),songs:field('songs',recordings),chordBanks:field('chordBanks',v=>arr(v,8,'chord banks').map(c=>c==null?null:chords(c))),playlist:field('playlist',v=>arr(v,50,'playlist').map(p=>{require(object(p),'playlist entry');return {name:name(p.name,60),setup:setup(p.setup)}})),sequencer:field('sequencer',sequence)};
}
// V2 remains a readable full fallback for older installations and quota errors.
// V3 is an atomic metadata journal referencing immutable, SHA-bound local PCM.
// A complete IndexedDB backup remains independent of these localStorage blobs.
export const STORAGE_KEYS={legacy:'gozie-workspace-v2',journal:'gozie-workspace-v3',pcm:'gozie-workspace-pcm-'};
const {legacy:JOURNAL,journal:COMPACT,pcm:PCM_PREFIX}=STORAGE_KEYS,DB='gozie-keyboard-projects',KEY='workspace';
const hashOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const validRevision=x=>x&&Number.isSafeInteger(x.rev)&&x.rev>=0&&object(x.project);
function compareEntry(a,b){return (a?.rev||0)-(b?.rev||0)||String(a?.writer||'').localeCompare(String(b?.writer||''))}
function readLocal(storage,key){try{const raw=storage.getItem(key);return {value:raw===null?null:JSON.parse(raw),bad:false}}catch{return {value:null,bad:true}}}
function currentMirrorRank(storage){let best=null;for(const key of [COMPACT,JOURNAL]){try{const raw=storage.getItem(key);if(!raw)continue;
 // All our journal variants put revision/writer first. Do not parse large PCM to inspect rank.
 const match=/^\{"rev":(\d+)(?:,"writer":"([a-zA-Z0-9_-]+)")?[,}]/.exec(raw.slice(0,160));if(match&&Number.isSafeInteger(+match[1])){const rank={rev:+match[1],writer:match[2]||''};if(compareEntry(rank,best)>0)best=rank}
 }catch{}}return best}
function createEntry(snapshot,rank){
 const {sampleBank=[],...settings}=snapshot.settings,assets=sampleBank.map(asset=>{const {pcm,...metadata}=asset;return {...metadata,pcmHash:sampleFingerprint(asset)}});
 // Detach mutable live state once, without copying/serializing PCM.
 const packed={...rank,format:1,project:copy({...snapshot,settings:{...settings,sampleBank:assets}})};
 const full={...rank,project:{...packed.project,settings:{...packed.project.settings,sampleBank:packed.project.settings.sampleBank.map(({pcmHash,...metadata},i)=>({...metadata,pcm:sampleBank[i].pcm}))}}};
 return {packed,full};
}
function referencedBlobs(journal){
 if(!validRevision(journal)||journal.format!==1||!Array.isArray(journal.project.settings?.sampleBank))throw Error('Invalid compact journal');
 const hashes=journal.project.settings.sampleBank.map(a=>a?.pcmHash);if(!hashes.every(hashOK))throw Error('Invalid compact asset identity');return new Set(hashes);
}
function hydrateCompact(entry,storage,fullSources){
 referencedBlobs(entry);const bank=entry.project.settings.sampleBank.map(({pcmHash,...metadata})=>{
  const matches=pcm=>typeof pcm==='string'&&sampleFingerprint({...metadata,pcm})===pcmHash;
  let pcm;try{pcm=storage.getItem(PCM_PREFIX+pcmHash)}catch{}
  if(!matches(pcm)){pcm=null;for(const candidate of fullSources){for(const asset of Array.isArray(candidate?.project?.settings?.sampleBank)?candidate.project.settings.sampleBank:[]){if(asset?.rate===metadata.rate&&asset?.frames===metadata.frames&&matches(asset.pcm)){pcm=asset.pcm;break}}if(pcm!==null)break}}
  if(!matches(pcm))throw Error('Missing or changed local PCM');
  return {...metadata,pcm};
 });
 return {...entry.project,settings:{...entry.project.settings,sampleBank:bank}};
}
// Never automatically evict immutable PCM keys: another open tab may still be
// committing an edit using them. The origin's finite quota is the bound. On
// pressure, use the atomic full V2 mirror as an alternate exact PCM source;
// repeated edits can still use compact metadata when the full source matches.
function writeMirror(storage,job,cache){
 if(compareEntry(job.full,currentMirrorRank(storage))<0)return false;
 const legacyAssets=()=>{const raw=storage.getItem(JOURNAL);if(cache.raw!==raw){cache.raw=raw;cache.assets=new Map();try{const bank=JSON.parse(raw||'null')?.project?.settings?.sampleBank;if(Array.isArray(bank))for(const asset of bank){const h=sampleFingerprint(asset);if(hashOK(h))cache.assets.set(h,asset.pcm)}}catch{}}return cache.assets||new Map()};
 const compact=preferLegacy=>{const legacy=preferLegacy?legacyAssets():null,legacyRaw=cache.raw;let usesLegacy=false;for(const [i,asset] of job.packed.project.settings.sampleBank.entries()){if(!hashOK(asset.pcmHash))throw Error('Invalid sample identity');const key=PCM_PREFIX+asset.pcmHash,pcm=job.full.project.settings.sampleBank[i].pcm;
  if(storage.getItem(key)!==pcm){if(legacy?.get(asset.pcmHash)===pcm)usesLegacy=true;else storage.setItem(key,pcm)}
 }if(usesLegacy&&storage.getItem(JOURNAL)!==legacyRaw)throw Error('Legacy PCM source changed');if(compareEntry(job.full,currentMirrorRank(storage))<0)return false;storage.setItem(COMPACT,JSON.stringify(job.packed));return true};
 // Once quota pressure has been observed, reuse matching full-fallback assets
 // rather than repeatedly attempting the same large failed allocation.
 try{return compact(cache.preferLegacy)}catch{cache.preferLegacy=true;try{return compact(true)}catch{}}
 try{if(compareEntry(job.full,currentMirrorRank(storage))<0)return false;storage.setItem(JOURNAL,JSON.stringify(job.full));return true}catch{return false}
}
function openDB(){return new Promise(resolve=>{try{const req=indexedDB.open(DB,1);let done=false;const finish=v=>{if(done){v?.close();return}done=true;clearTimeout(timer);resolve(v)},timer=setTimeout(()=>finish(null),1800);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('projects'))req.result.createObjectStore('projects')};req.onsuccess=()=>finish(req.result);req.onerror=req.onblocked=()=>finish(null)}catch{resolve(null)}})}
function readDB(db){return new Promise((resolve,reject)=>{try{const r=db.transaction('projects').objectStore('projects').get(KEY);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error||Error('Storage read failed'))}catch(err){reject(err)}})}
function writeDB(db,entry,base){return new Promise((resolve,reject)=>{try{const t=db.transaction('projects','readwrite'),store=t.objectStore('projects'),read=store.get(KEY);let accepted=false;
 read.onsuccess=()=>{if(!validRevision(read.result)||compareEntry(read.result,base)<=0){try{store.put(entry,KEY);accepted=true}catch(err){try{t.abort()}catch{}reject(err)}}};
 t.oncomplete=()=>resolve(accepted?true:'conflict');t.onerror=t.onabort=()=>reject(t.error||Error('Storage transaction failed'))}catch(err){reject(err)}})}
// A rank describes the actual loaded/committed snapshot, not merely the
// latest number observed. An old in-memory view must never issue a fresh
// higher rank over another tab's work.
export function createProjectStore({storage,disk=null,writeDisk=null,readDisk=null,withLock=null,clock=Date.now,writer=globalThis.crypto?.randomUUID?.()||'writer-'+Math.random().toString(36).slice(2),deferMs=160}={}){
 const legacy=readLocal(storage,JOURNAL),compact=readLocal(storage,COMPACT),sorted=[{entry:compact.value,compact:true},{entry:legacy.value},{entry:disk}].filter(x=>validRevision(x.entry)).sort((a,b)=>compareEntry(b.entry,a.entry));
 let project=null,base=null,warning=(legacy.bad||compact.bad||(legacy.value&&!validRevision(legacy.value))||(compact.value&&!validRevision(compact.value)))?'Some saved data could not be read; old storage was retained.':'';
 for(const x of sorted){try{project=validateProject(x.compact?hydrateCompact(x.entry,storage,[disk,legacy.value]):x.entry.project);base={rev:x.entry.rev,writer:x.entry.writer||''};break}catch{warning='Some saved data could not be read; old storage was retained.'}}
 if(!project){const old=readLocal(storage,'gozie-keyboard-v1').value,seq=readLocal(storage,'gozie-sequencer-v1').value;project=emptyProject();try{if(old?.settings)project=validateProject({...old,version:1},project);if(seq)project.sequencer=sequence(seq)}catch{warning='Older data could not all be migrated; original storage retained.'}}
 let last=Math.max(base?.rev||0,...sorted.map(x=>x.entry.rev)),queued=null,active=null,timer=null,lastStarted=-Infinity,lastBank=project.settings.sampleBank,mirrorCache={raw:undefined,assets:null,preferLegacy:validRevision(legacy.value)},conflict=false,failed=false;
 const finish=(job,ok)=>{for(const done of job.waiters)done(ok)};
 const newerMirror=()=>compareEntry(currentMirrorRank(storage),base)>0;
 const rejectConflict=()=>{conflict=true;failed=true;return false};
 const accept=job=>{base={rev:job.full.rev,writer:job.full.writer};failed=false;return true};
 function commitLocal(job){if(conflict||newerMirror())return rejectConflict();return writeMirror(storage,job,mirrorCache)?accept(job):(failed=true,false)}
 async function commit(job){
  if(conflict||newerMirror())return rejectConflict();
  if(writeDisk){
   let result=false;try{result=await writeDisk(job.full,base)}catch{}
   if(result==='conflict'||result==='superseded')return rejectConflict();
   if(result===true){accept(job);writeMirror(storage,job,mirrorCache);return true}
   // No mirror before the authoritative transaction. On a failed write,
   // fall back only if the disk head can still be checked (when available).
   if(readDisk){try{const head=await readDisk();if(validRevision(head)&&compareEntry(head,base)>0)return rejectConflict()}catch{failed=true;return false}}
  }
  return commitLocal(job)
 }
 function flush(){
  clearTimeout(timer);timer=null;if(active||!queued)return active?.promise;const job=queued;queued=null;active=job;lastStarted=Date.now();
  job.promise=(async()=>{let ok=false;try{ok=withLock?await withLock(()=>commit(job)):await commit(job)}catch{failed=true}
   if(!ok&&queued&&!conflict)queued.waiters.unshift(...job.waiters);else finish(job,ok);
  })().finally(()=>{active=null;if(queued){if(queued.immediate||conflict)flush();else schedule()}});
  return job.promise;
 }
 async function flushAll(){while(active||queued)await flush();return !failed&&!conflict}
 function schedule(){if(!timer&&!active&&queued)timer=setTimeout(flush,Math.max(0,deferMs-(Date.now()-lastStarted)))}
 return {project,warning,mode:writeDisk?'IndexedDB':'local storage',flush,flushAll,get conflict(){return conflict},get failed(){return failed},get pending(){return !!(active||queued)},save(snapshot,{mirror=true,coalesce=false}={}){
  if(conflict||newerMirror())return Promise.resolve(rejectConflict());
  const rank={rev:last=Math.max(last+1,clock(),(base?.rev||0)+1),writer},job=createEntry(snapshot,rank),assetChanged=snapshot.settings.sampleBank!==lastBank;
  lastBank=snapshot.settings.sampleBank;job.immediate=!coalesce||assetChanged||!writeDisk||!mirror;job.waiters=[];
  if(!writeDisk&&!withLock)return Promise.resolve(commitLocal(job));
  const result=new Promise(resolve=>job.waiters.push(resolve));if(queued)job.waiters.unshift(...queued.waiters);queued=job;
  if(job.immediate||Date.now()-lastStarted>=deferMs)flush();else schedule();return result;
 }};
}
export async function openProjectStore(){
 const db=await openDB();let storage=null,disk=null;try{storage=globalThis.localStorage}catch{}try{if(db)disk=await readDB(db)}catch{}
 const withLock=globalThis.navigator?.locks?.request?fn=>navigator.locks.request('gozie-keyboard-workspace-v2',fn):null;
 const store=createProjectStore({storage,disk,writeDisk:db?(entry,base)=>writeDB(db,entry,base):null,readDisk:db?()=>readDB(db):null,withLock});
 globalThis.addEventListener?.('pagehide',()=>store.flush());return store;
}
