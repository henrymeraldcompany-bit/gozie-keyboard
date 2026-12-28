import {normalizeMultisample,normalizeMultisampleBank} from './multisample.js?v=41';
import {normalizeKeyboardFX} from './keyboard-effects.js?v=41';
import {defaultSetlists,normalizeSetlists} from './setlists.js?v=41';
import {normalizeSampleBank,normalizeSampleMapping} from './sample-instruments.js?v=41';
import {defaultState,STYLES,VOICES,CHORD_TYPES,makeChord} from './music.js?v=41';
import {normalizePatchBank,resolvePatch,resolveMix} from './voice-editor.js?v=41';
import {newSong,sanitizeSong,MAX_TICK} from './sequencer.js?v=41';
import {normalizeLoopChord} from './chord-loop.js?v=41';
import {normalizePads} from './pads.js?v=41';
import {normalizeDrumSetup} from './drums.js?v=41';
import {normalizeCustomStyles} from './style-creator.js?v=41';
import {normalizeMidiPrefs} from './midi-routing.js?v=41';
import {defaultRegistrationMemory,migrateLegacyRegistrations,validateRegistrationMemory,legacyRegistrations} from './registration-memory.js?v=41';
import {normalizeVocalPrefs} from './vocal.js?v=41';
import {validateUserStyle,normalizeUserStyles} from './user-styles.js?v=41';
import {normalizeScale,normalizeScaleBank} from './scale-tuning.js?v=41';
import {normalizeDeckPrefs} from './audio-decks.js?v=41';
import {normalizeOTSOverrides,normalizeOTSSnapshot} from './ots.js?v=41';
import {resolveCompressor,resolveMasterFX} from './dynamics-insert.js?v=41';
import {resolveExpression} from './performance-expression.js?v=41';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x),own=(x,k)=>Object.hasOwn(x,k),num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
const require=(test,label)=>{if(!test)throw Error('Invalid '+label)};
const arr=(v,max,label)=>{require(Array.isArray(v)&&v.length<=max,label);return v};
const name=(v,max)=>{require(typeof v==='string'&&v.trim().length>0&&v.length<=max,'name');return v.trim()};
const copy=x=>JSON.parse(JSON.stringify(x));
function chords(x){return arr(x,32,'chord sequence').map(c=>{require(object(c)&&int(c.root,0,11)&&own(CHORD_TYPES,c.type)&&int(c.bass??c.root,0,11),'chord');return normalizeLoopChord(c)})}
function setup(x,priorBank=[],priorPads,priorDrums,priorCustom={},priorMidi,priorVocal,priorScaleBank=[],priorDeckPrefs,priorOTS={}){
 require(object(x),'settings');const d=defaultState();delete d.multisampleBank;
 require(Array.isArray(x.parts)&&x.parts.length===10,'parts');
 d.parts=x.parts.map((p,i)=>{require(object(p)&&int(p.voice,0,VOICES.length-1)&&num(p.volume,0,1)&&num(p.pan,-1,1),'part');const out={...d.parts[i],voice:p.voice,volume:p.volume,pan:p.pan};for(const k of ['enabled','muted','solo'])if(own(p,k)){require(typeof p[k]==='boolean',k);out[k]=p[k]}if(own(p,'octave')){require(int(p.octave,-4,4),'octave');out.octave=p.octave}if(p.patch)out.patch=resolvePatch(p.voice,p.patch);if(p.patchName)out.patchName=name(p.patchName,48);if(p.mix)out.mix=resolveMix(p.mix);if(own(p,'compressor'))out.compressor=resolveCompressor(p.compressor);if(own(p,'expression'))out.expression=resolveExpression(p.expression);if(own(p,'sample')){require(i!==4&&i!==9&&!own(p,'multisample'),'sample part');out.sample=normalizeSampleMapping(p.sample)}if(own(p,'multisample')){require(i!==4&&i!==9,'multisample part');out.multisample=normalizeMultisample(p.multisample)}return out});
 const bounds={style:[0,STYLES.length-1],tempo:[20,300],variation:[0,3],master:[0,1],reverb:[0,1],delay:[0,1],transpose:[-12,12],octave:[-3,3],tune:[415,467],split:[0,127],dynamics:[0,1]};
 for(const [k,[lo,hi]] of Object.entries(bounds))if(own(x,k)){require(num(x[k],lo,hi)&&(!['style','variation','transpose','octave','split'].includes(k)||Number.isInteger(x[k])),k);d[k]=x[k]}
 for(const k of ['splitEnabled','acmp','sustain','harmony','arpeggio','mono','metro','autoFill'])if(own(x,k)){require(typeof x[k]==='boolean',k);d[k]=x[k]}
 if(own(x,'fingering')){require(['fingered','strict','single','onbass','full'].includes(x.fingering),'fingering');d.fingering=x.fingering}
 if(own(x,'loop'))d.loop=chords(x.loop);
 if(own(x,'userStyle')&&x.userStyle!==null){d.userStyle=validateUserStyle(x.userStyle,STYLES);d.style=d.userStyle.sourceFactory}
 d.custom=normalizeCustomStyles(own(x,'custom')?x.custom:priorCustom,STYLES);
 if(own(x,'patchBank')){require(Array.isArray(x.patchBank)&&x.patchBank.length<=32,'voice bank');const bank=normalizePatchBank(x.patchBank);require(bank.length===x.patchBank.length,'voice bank entry');d.patchBank=bank}else d.patchBank=copy(priorBank);
 d.keyboardFX=normalizeKeyboardFX(x.keyboardFX);d.pads=normalizePads(own(x,"pads")?x.pads:priorPads);d.drumKit=normalizeDrumSetup(own(x,"drumKit")?x.drumKit:priorDrums);d.midiPrefs=normalizeMidiPrefs(own(x,"midiPrefs")?x.midiPrefs:priorMidi);d.vocalPrefs=normalizeVocalPrefs(own(x,"vocalPrefs")?x.vocalPrefs:priorVocal);d.scale=normalizeScale(x.scale);d.scaleBank=normalizeScaleBank(own(x,'scaleBank')?x.scaleBank:priorScaleBank);d.deckPrefs=normalizeDeckPrefs(own(x,'deckPrefs')?x.deckPrefs:priorDeckPrefs);d.masterFX=resolveMasterFX(x.masterFX);d.otsOverrides=normalizeOTSOverrides(own(x,'otsOverrides')?x.otsOverrides:priorOTS);d.otsSnapshot=normalizeOTSSnapshot(x.otsSnapshot);if(d.otsSnapshot?.factory!==d.style)d.otsSnapshot=null;if(own(x,'otsLink')){require(typeof x.otsLink==='boolean','OTS link');d.otsLink=x.otsLink}return d;
}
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
const JOURNAL='gozie-workspace-v2',DB='gozie-keyboard-projects',KEY='workspace';
const getLocal=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
function openDB(){return new Promise(resolve=>{try{const req=indexedDB.open(DB,1);let done=false;const finish=v=>{if(done){v?.close();return}done=true;clearTimeout(timer);resolve(v)},timer=setTimeout(()=>finish(null),1800);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('projects'))req.result.createObjectStore('projects')};req.onsuccess=()=>finish(req.result);req.onerror=req.onblocked=()=>finish(null)}catch{resolve(null)}})}
function readDB(db){return new Promise(resolve=>{try{const r=db.transaction('projects').objectStore('projects').get(KEY);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null)}catch{resolve(null)}})}
function writeDB(db,entry){return new Promise((resolve,reject)=>{try{const t=db.transaction('projects','readwrite');t.objectStore('projects').put(entry,KEY);t.oncomplete=()=>resolve();t.onerror=t.onabort=()=>reject(t.error||Error('Storage transaction failed'))}catch(err){reject(err)}})}
export async function openProjectStore(){
 const db=await openDB(),journal=getLocal(JOURNAL),disk=db?await readDB(db):null,sorted=[journal,disk].filter(x=>x&&Number.isFinite(x.rev)&&x.project).sort((a,b)=>b.rev-a.rev);let project=null,rev=0,warning='';
 for(const x of sorted){try{project=validateProject(x.project);rev=x.rev;break}catch{warning='Some saved data could not be read; old storage was retained.'}}
 if(!project){const legacy=getLocal('gozie-keyboard-v1'),seq=getLocal('gozie-sequencer-v1');project=emptyProject();try{if(legacy?.settings)project=validateProject({...legacy,version:1},project);if(seq)project.sequencer=sequence(seq)}catch{warning='Older data could not all be migrated; original storage retained.'}}
 let pending=Promise.resolve(),last=rev;
 return {project,warning,mode:db?'IndexedDB':'local storage',save(snapshot,{mirror=true}={}){
  const {sampleBank=[],...settings}=snapshot.settings,project=copy({...snapshot,settings});project.settings.sampleBank=sampleBank.map(x=>({...x,mapping:{...x.mapping}}));const entry={rev:last=Math.max(last+1,Date.now()),project};let mirrored=false;
  // A small synchronous journal avoids lost changes during a quick reload; IndexedDB stores larger projects.
  if(mirror){try{localStorage.setItem(JOURNAL,JSON.stringify(entry));mirrored=true}catch{}}
  const task=pending.catch(()=>{}).then(async()=>{if(db){try{await writeDB(db,entry);if(!mirrored)try{localStorage.setItem(JOURNAL,JSON.stringify(entry))}catch{};return true}catch{}}if(mirrored)return true;if(!mirror){try{localStorage.setItem(JOURNAL,JSON.stringify(entry));return true}catch{}}return false});pending=task;return task;
 }};
}
