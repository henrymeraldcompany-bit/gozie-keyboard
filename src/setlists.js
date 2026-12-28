// Ordered stage setlists are lightweight references, never copied setup data.
// Missing stable IDs deliberately remain unresolved until explicitly relinked.
import {stableRegistrationId,registrationId,resolveRegistrationReference} from './registration-memory.js?v=42';
export const SETLIST_LIMIT=12,SETLIST_ENTRY_LIMIT=80,SETLIST_FILE_LIMIT=256000;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x),idOK=stableRegistrationId,clone=x=>JSON.parse(JSON.stringify(x));
const require=(test,msg)=>{if(!test)throw Error(msg)};
const text=(v,max,label,blank=false)=>{require(typeof v==='string'&&v.length<=max&&(blank||v.trim()),'Invalid '+label);return v.trim()};
export const defaultSetlists=()=>({lists:[],activeId:null});
export const activeSetlist=state=>state.lists.find(x=>x.id===state.activeId)||null;
export const selectedSetlistEntry=state=>{const l=activeSetlist(state);return l?.entries.find(x=>x.id===l.cursorId)||null};
function reference(ref){require(object(ref)&&idOK(ref.bankId)&&idOK(ref.slotId),'Invalid registration reference');return {bankId:ref.bankId,slotId:ref.slotId}}
function entry(raw){
 require(object(raw)&&idOK(raw.id)&&object(raw.hint),'Invalid setlist entry');
 return {id:raw.id,title:text(raw.title,80,'entry title'),notes:text(raw.notes,400,'entry notes',true),ref:reference(raw.ref),hint:{bank:text(raw.hint.bank,40,'bank hint'),slot:text(raw.hint.slot,40,'slot hint')}}
}
function list(raw){
 require(object(raw)&&idOK(raw.id)&&Array.isArray(raw.entries)&&raw.entries.length<=SETLIST_ENTRY_LIMIT,'Invalid setlist');const entries=raw.entries.map(entry);
 require(new Set(entries.map(x=>x.id)).size===entries.length,'Duplicate setlist entry identity');require(raw.cursorId===null||entries.some(x=>x.id===raw.cursorId),'Invalid setlist selection');
 return {id:raw.id,name:text(raw.name,60,'setlist name'),entries,cursorId:raw.cursorId}
}
export function normalizeSetlists(raw=defaultSetlists()){
 require(object(raw)&&Array.isArray(raw.lists)&&raw.lists.length<=SETLIST_LIMIT,'Invalid setlist library');const lists=raw.lists.map(list);
 require(new Set(lists.map(x=>x.id)).size===lists.length&&new Set(lists.map(x=>x.name.toLowerCase())).size===lists.length,'Duplicate setlist identity or name');
 const entryIds=lists.flatMap(x=>x.entries.map(e=>e.id));require(new Set(entryIds).size===entryIds.length,'Duplicate setlist entry identity');
 require(lists.length?lists.some(x=>x.id===raw.activeId):raw.activeId===null,'Invalid active setlist');
 return {lists,activeId:raw.activeId}
}
function withActive(state,next){return {...state,lists:state.lists.map(x=>x.id===next.id?next:x)}}
function requireActive(state){const l=activeSetlist(state);require(l,'Create a setlist first');return l}
function requireEntry(l,id){const e=l.entries.find(x=>x.id===id);require(e,'Select an entry first');return e}
const uniqueName=(state,name)=>{const base=text(name,60,'setlist name');let result=base,i=2;while(state.lists.some(x=>x.name.toLowerCase()===result.toLowerCase())){const suffix=' ('+i+++')';result=base.slice(0,60-suffix.length)+suffix}return result};
export function selectSetlist(state,id){require(state.lists.some(x=>x.id===id),'Setlist missing');return {...state,activeId:id}}
export function addSetlist(state,name){
 require(state.lists.length<SETLIST_LIMIT,'Twelve setlists maximum');name=text(name,60,'setlist name');require(!state.lists.some(x=>x.name.toLowerCase()===name.toLowerCase()),'Setlist name already used');const id=registrationId('setlist');return {lists:[...state.lists,{id,name,entries:[],cursorId:null}],activeId:id}
}
export function renameSetlist(state,name){const l=requireActive(state);name=text(name,60,'setlist name');require(!state.lists.some(x=>x.id!==l.id&&x.name.toLowerCase()===name.toLowerCase()),'Setlist name already used');return withActive(state,{...l,name})}
export function deleteSetlist(state){const l=requireActive(state),i=state.lists.findIndex(x=>x.id===l.id),lists=state.lists.filter(x=>x.id!==l.id);return {lists,activeId:lists[Math.min(i,lists.length-1)]?.id??null}}
const readyRef=(memory,ref)=>{const r=resolveRegistrationReference(memory,reference(ref));require(r.status==='ready','Choose an existing saved registration');return {ref:reference(ref),hint:{bank:r.bank.name,slot:r.slot.name},title:r.slot.name}};
export function addSetlistEntry(state,memory,ref,title='',notes=''){
 const l=requireActive(state);require(l.entries.length<SETLIST_ENTRY_LIMIT,'Setlist is full (80 entries)');require(typeof title==='string','Invalid entry title');const r=readyRef(memory,ref),id=registrationId('entry'),e=entry({id,title:title.trim()||r.title,notes,ref:r.ref,hint:r.hint});
 return withActive(state,{...l,entries:[...l.entries,e],cursorId:l.cursorId??id})
}
export function selectSetlistEntry(state,id){const l=requireActive(state);requireEntry(l,id);return withActive(state,{...l,cursorId:id})}
export function editSetlistEntry(state,id,title,notes){const l=requireActive(state);requireEntry(l,id);return withActive(state,{...l,entries:l.entries.map(e=>e.id===id?entry({...e,title,notes}):e)})}
export function relinkSetlistEntry(state,id,memory,ref){const l=requireActive(state);requireEntry(l,id);const r=readyRef(memory,ref);return withActive(state,{...l,entries:l.entries.map(e=>e.id===id?{...e,ref:r.ref,hint:r.hint}:e)})}
export function removeSetlistEntry(state,id){const l=requireActive(state);requireEntry(l,id);const i=l.entries.findIndex(x=>x.id===id),entries=l.entries.filter(x=>x.id!==id);return withActive(state,{...l,entries,cursorId:l.cursorId===id?(entries[Math.min(i,entries.length-1)]?.id??null):l.cursorId})}
export function moveSetlistEntry(state,id,direction){const l=requireActive(state),i=l.entries.findIndex(x=>x.id===id),j=i+direction;require(i>=0&&(direction===1||direction===-1),'Invalid setlist move');if(j<0||j>=l.entries.length)return state;const entries=[...l.entries];[entries[i],entries[j]]=[entries[j],entries[i]];return withActive(state,{...l,entries})}
export function stepSetlist(state,direction){require(direction===1||direction===-1,'Invalid setlist direction');const l=activeSetlist(state);if(!l?.entries.length)return {state,status:'empty'};const current=l.entries.findIndex(x=>x.id===l.cursorId),next=current<0?(direction>0?0:l.entries.length-1):current+direction;if(next<0||next>=l.entries.length)return {state,status:direction>0?'complete':'beginning'};return {state:withActive(state,{...l,cursorId:l.entries[next].id}),status:'selected'}}
export function searchSetlist(state,memory,query=''){const l=activeSetlist(state);if(!l)return [];const needle=String(query).trim().toLowerCase();return l.entries.map((e,index)=>{const resolution=resolveRegistrationReference(memory,e.ref);return {entry:e,index,resolution}}).filter(({entry:e,resolution:r})=>!needle||[e.title,e.notes,e.hint.bank,e.hint.slot,r.bank?.name,r.slot?.name,r.status==='ready'?'ready':'missing registration'].some(v=>String(v||'').toLowerCase().includes(needle)))}
export function setlistFile(state){const l=requireActive(state);return {format:'gozie-setlist',version:1,setlist:clone(l)}}
export function importSetlistFile(state,raw){
 require(raw?.format==='gozie-setlist'&&raw.version===1,'Invalid GOZIE setlist file');require(state.lists.length<SETLIST_LIMIT,'Twelve setlists maximum');const source=list(raw.setlist),id=registrationId('setlist'),entries=source.entries.map(e=>({...clone(e),id:registrationId('entry')})),selected=source.entries.findIndex(e=>e.id===source.cursorId);
 return normalizeSetlists({lists:[...state.lists,{id,name:uniqueName(state,source.name),entries,cursorId:selected<0?null:entries[selected].id}],activeId:id})
}
