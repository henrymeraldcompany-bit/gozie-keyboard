// GOZIE local user-style files, independent from manufacturer/OEM formats.
// Entries contain only arranger rhythm triggers and original app parameters.
import {LEGACY_TRACKS,STYLE_TRACKS,normalizeCustomStyles} from './style-creator.js?v=55';
import {normalizeOTSBank,resolvedOTS,factoryOTS} from './ots.js?v=55';
export const USER_STYLE_LIMIT=32,STYLE_FILE_FORMAT='gozie-user-style';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const num=(n,a,b)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b;
const clone=x=>JSON.parse(JSON.stringify(x));
const idValid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
function nameValid(x){if(typeof x!=='string'||!x.trim()||x.length>40)throw Error('Style name must contain 1–40 characters');return x.trim()}
function tracks(raw,beats){
 if(!object(raw)||Object.keys(raw).length!==LEGACY_TRACKS.length||Object.keys(raw).some(k=>!LEGACY_TRACKS.includes(k)))throw Error('Invalid user style base rhythm');
 const out={};for(const k of LEGACY_TRACKS){const v=raw[k];if(!Array.isArray(v)||v.length>16||v.some(n=>!int(n,0,beats*4-1)))throw Error('Invalid user style step');out[k]=[...new Set(v)].sort((a,b)=>a-b)}return out;
}
export function validateUserStyle(raw,factories){
 if(!object(raw)||!idValid(raw.id)||!int(raw.sourceFactory,0,factories.length-1)||!int(raw.tempo,20,300)||![3,4].includes(raw.beats)||!num(raw.swing,.5,.75)||!int(raw.variation,0,3)||!num(raw.dynamics,0,1))throw Error('Invalid user style');
 const allowed=['id','name','sourceFactory','tempo','beats','swing','variation','dynamics','base','custom','ots'];
 if(Object.keys(raw).some(k=>!allowed.includes(k)))throw Error('Unknown user style field');
 const base=tracks(raw.base,raw.beats),style={id:raw.sourceFactory,beats:raw.beats,...base};
 if(!object(raw.custom)||!object(raw.custom.base)||!object(raw.custom.sections))throw Error('Invalid user style section patterns');
 // GOZIE-specific style creator validation is reused on the draft's meter.
 const styles=[];styles[raw.sourceFactory]=style;
 const custom=normalizeCustomStyles({[raw.sourceFactory]:raw.custom},styles)[raw.sourceFactory];
 return {id:raw.id,name:nameValid(raw.name),sourceFactory:raw.sourceFactory,tempo:raw.tempo,beats:raw.beats,swing:raw.swing,variation:raw.variation,dynamics:raw.dynamics,base,custom,...(Object.hasOwn(raw,'ots')?{ots:normalizeOTSBank(raw.ots).map((slot,i)=>slot??factoryOTS(raw.sourceFactory,i))}:{})};
}
export function normalizeUserStyles(raw,factories){
 if(!Array.isArray(raw)||raw.length>USER_STYLE_LIMIT)throw Error('Invalid user style library');
 const out=raw.map(s=>validateUserStyle(s,factories));
 if(new Set(out.map(s=>s.id)).size!==out.length||new Set(out.map(s=>s.name.toLowerCase())).size!==out.length)throw Error('Duplicate user style');
 return out;
}
export function runtimeStyle(s){
 return {id:s.sourceFactory,name:s.name,genre:'User',tempo:s.tempo,beats:s.beats,swing:s.swing===.5?undefined:s.swing,...clone(s.base)};
}
export function snapshotUserStyle(state,factories,id,name){
 if(state.userStyle){return validateUserStyle({...clone(state.userStyle),id,name,tempo:state.tempo,variation:state.variation,dynamics:state.dynamics,...(state.userStyle.ots||id!==state.userStyle.id?{ots:resolvedOTS(state)}:{})},factories)}
 const source=factories[state.style];if(!source)throw Error('Invalid source style');
 const entry=normalizeCustomStyles({[source.id]:state.custom?.[source.id]||{}},factories)[source.id];
 // A legacy base override is flattened into the new independent rhythm, while
 // untouched factory behavior and fully edited section triggers stay exact.
 const base=Object.fromEntries(LEGACY_TRACKS.map(k=>[k,[...(entry.base[k]??source[k])]]));
 return validateUserStyle({id,name,sourceFactory:source.id,tempo:state.tempo,beats:source.beats,swing:source.swing??.5,variation:state.variation,dynamics:state.dynamics,base,custom:{base:{},sections:clone(entry.sections),...(entry.lengths?{lengths:clone(entry.lengths)}:{}),...(entry.noteSections?{noteSections:clone(entry.noteSections)}:{}),...(entry.audioSections?{audioSections:clone(entry.audioSections)}:{})},ots:resolvedOTS(state)},factories);
}
export function recallUserStyle(state,entry,factories){
 const s=validateUserStyle(entry,factories);
 return {...state,otsSnapshot:null,userStyle:clone(s),style:s.sourceFactory,tempo:s.tempo,variation:s.variation,dynamics:s.dynamics};
}
export function insertUserStyle(library,entry,factories){
 if(library.length>=USER_STYLE_LIMIT)throw Error('User style library is full');
 const s=validateUserStyle(entry,factories);if(library.some(x=>x.id===s.id||x.name.toLowerCase()===s.name.toLowerCase()))throw Error('Choose a unique user style name and ID');
 return [...library,s];
}
export function updateUserStyle(library,entry,factories){
 const s=validateUserStyle(entry,factories),index=library.findIndex(x=>x.id===s.id);if(index<0)throw Error('Save As to add this style');
 if(library.some((x,i)=>i!==index&&x.name.toLowerCase()===s.name.toLowerCase()))throw Error('That style name is already used');
 return library.map((x,i)=>i===index?s:x);
}
export const deleteUserStyle=(library,id)=>library.filter(s=>s.id!==id);
export function userStyleDirty(state,library,factories){
 if(!state.userStyle)return false;const saved=library.find(s=>s.id===state.userStyle.id);if(!saved)return true;
 return JSON.stringify(snapshotUserStyle(state,factories,saved.id,state.userStyle.name))!==JSON.stringify(saved);
}
export function toggleUserBase(style,track,step,factories){
 if(!LEGACY_TRACKS.includes(track)||!int(step,0,style.beats*4-1))throw Error('Invalid base rhythm step');
 const base={...style.base},custom=clone(style.custom),steps=custom.base[track]??base[track];
 base[track]=steps.includes(step)?steps.filter(x=>x!==step):[...steps,step];delete custom.base[track];
 return validateUserStyle({...style,base,custom},factories);
}
export function resizeUserStyle(style,beats,factories){
 if(![3,4].includes(beats))throw Error('Invalid user style meter');
 if(Object.values(style.custom.audioSections||{}).some(m=>beats%m.beats!==0))throw Error('Clear incompatible Audio Style beat mappings before changing meter');
 const limit=beats*4,clip=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.filter(n=>n<limit)]));
 return validateUserStyle({...style,beats,base:clip(style.base),custom:{base:clip(style.custom.base),sections:Object.fromEntries(Object.entries(style.custom.sections).map(([key,v])=>[key,clip(v)])),...(style.custom.lengths?{lengths:clone(style.custom.lengths)}:{}),...(style.custom.audioSections?{audioSections:clone(style.custom.audioSections)}:{}),...(style.custom.noteSections?{noteSections:Object.fromEntries(Object.entries(style.custom.noteSections).map(([key,tracks])=>[key,Object.fromEntries(Object.entries(tracks).map(([track,notes])=>[track,notes.filter(n=>n.step<limit)]))]))}:{})}},factories);
}
export function styleFile(style,factories){
 return {format:STYLE_FILE_FORMAT,version:1,style:validateUserStyle(style,factories)};
}
export function parseStyleFile(raw,factories){
 if(!object(raw)||raw.format!==STYLE_FILE_FORMAT||raw.version!==1||Object.keys(raw).some(k=>!['format','version','style'].includes(k)))throw Error('Not a GOZIE user style file');
 return validateUserStyle(raw.style,factories);
}
export function importUserStyle(library,raw,id,factories){
 const s=parseStyleFile(raw,factories),names=new Set(library.map(x=>x.name.toLowerCase()));let name=s.name,n=2;
 while(names.has(name.toLowerCase())){const suffix=' ('+n+')';n++;name=s.name.slice(0,40-suffix.length)+suffix}
 return insertUserStyle(library,{...s,id,name},factories);
}
