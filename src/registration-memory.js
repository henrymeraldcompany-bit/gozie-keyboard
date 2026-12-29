import {sampleFingerprint} from './sample-fingerprint.js?v=66';
// Named registration banks are local setup snapshots, separate from songs and
// project-global voice library. The legacy ten-slot array maps to bank one.
export const BANK_LIMIT=8,SLOT_COUNT=10,SEQUENCE_LIMIT=40;
export const FREEZE_CATEGORIES=[
 ['voices','Voices & layers'],['style','Style & tempo'],['mixer','Mixer & effects'],
 ['accompaniment','Accompaniment, pads & chords'],['keyboard','Keyboard controls'],['midi','MIDI routing preferences'],['vocal','Vocal effect preferences'],
];
const clone=x=>JSON.parse(JSON.stringify(x));
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const named=x=>{if(typeof x!=='string'||!x.trim()||x.length>40)throw Error('Enter a name from 1 to 40 characters');return x.trim()};
const slotIndex=i=>{if(!integer(i,0,SLOT_COUNT-1))throw Error('Invalid registration slot');return i};
const bankIndex=(m,i)=>{if(!integer(i,0,m.banks.length-1))throw Error('Invalid registration bank');return i};
export const stableRegistrationId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
export const registrationId=prefix=>prefix+'_'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2));
const checkedId=(raw,prefix)=>{if(!Object.hasOwn(raw,'id'))return registrationId(prefix);if(!stableRegistrationId(raw.id))throw Error('Invalid registration identity');return raw.id};
const blankBank=name=>({id:registrationId('bank'),name,slots:Array(SLOT_COUNT).fill(null),sequence:[],cursor:-1,wrap:false});
export const defaultRegistrationMemory=()=>({banks:[blankBank('Bank 1')],activeBank:0,freeze:{enabled:false,categories:['mixer']}});
export const currentBank=m=>m.banks[m.activeBank];
function withBank(m,bank,i=m.activeBank){const banks=[...m.banks];banks[bankIndex(m,i)]=bank;return {...m,banks}}
export function legacyRegistrations(memory){const result=memory.banks[0].slots.map(s=>s?clone(s.setup):null);while(result.length&&result.at(-1)==null)result.pop();return result}
export function migrateLegacyRegistrations(registrations,prior=defaultRegistrationMemory()){
 if(!Array.isArray(registrations)||registrations.length>SLOT_COUNT)throw Error('Invalid registrations');
 const base=prior.banks[0],bank={...base,id:base.id??registrationId('bank'),slots:Array.from({length:SLOT_COUNT},(_,i)=>registrations[i]==null?null:{id:registrationId('slot'),name:'Registration '+(i+1),setup:clone(registrations[i])}),sequence:[],cursor:-1};
 return withBank(prior,bank,0);
}
export function validateRegistrationMemory(raw,validateSetup=clone){
 if(!object(raw)||!Array.isArray(raw.banks)||!raw.banks.length||raw.banks.length>BANK_LIMIT||!integer(raw.activeBank,0,raw.banks.length-1)||!object(raw.freeze)||typeof raw.freeze.enabled!=='boolean'||!Array.isArray(raw.freeze.categories))throw Error('Invalid registration memory');
 const categories=[...new Set(raw.freeze.categories)];if(categories.length>FREEZE_CATEGORIES.length||categories.some(x=>!FREEZE_CATEGORIES.some(([id])=>id===x)))throw Error('Invalid freeze categories');
 const banks=raw.banks.map(b=>{
  if(!object(b)||!Array.isArray(b.slots)||b.slots.length!==SLOT_COUNT||!Array.isArray(b.sequence)||b.sequence.length>SEQUENCE_LIMIT||!integer(b.cursor,-1,b.sequence.length-1)||typeof b.wrap!=='boolean')throw Error('Invalid registration bank');
  const slots=b.slots.map(s=>{if(s==null)return null;if(!object(s)||!object(s.setup))throw Error('Invalid registration slot');return {id:checkedId(s,'slot'),name:named(s.name),setup:validateSetup(s.setup)}});
  if(b.sequence.some(i=>!integer(i,0,SLOT_COUNT-1)||!slots[i]))throw Error('Invalid registration sequence');
  return {id:checkedId(b,'bank'),name:named(b.name),slots,sequence:[...b.sequence],cursor:b.cursor,wrap:b.wrap};
 });
 if(new Set(banks.map(b=>b.name.toLowerCase())).size!==banks.length)throw Error('Registration bank names must be unique');const ids=banks.flatMap(b=>[b.id,...b.slots.filter(Boolean).map(s=>s.id)]);if(new Set(ids).size!==ids.length)throw Error('Registration identities must be unique');
 return {banks,activeBank:raw.activeBank,freeze:{enabled:raw.freeze.enabled,categories}};
}
export function registrationReference(memory,bank,slot){const b=memory.banks[bank],s=b?.slots[slot];return b&&s?{bankId:b.id,slotId:s.id}:null}
export function resolveRegistrationReference(memory,ref){
 if(!ref||!stableRegistrationId(ref.bankId)||!stableRegistrationId(ref.slotId))return {status:'invalid'};
 const bankIndex=memory.banks.findIndex(b=>b.id===ref.bankId);if(bankIndex<0)return {status:'missing-bank'};
 const bank=memory.banks[bankIndex],slotIndex=bank.slots.findIndex(s=>s?.id===ref.slotId);if(slotIndex<0)return {status:'missing-slot',bank,bankIndex};
 return {status:'ready',bank,slot:bank.slots[slotIndex],bankIndex,slotIndex}
}
export function registrationReferences(memory){return memory.banks.flatMap((bank,bankIndex)=>bank.slots.flatMap((slot,slotIndex)=>slot?[{ref:{bankId:bank.id,slotId:slot.id},bank,slot,bankIndex,slotIndex}]:[]))}
export function selectBank(m,i){return {...m,activeBank:bankIndex(m,i)}}
export function addBank(m){
 if(m.banks.length>=BANK_LIMIT)throw Error('Eight banks maximum');
 let n=1;const names=new Set(m.banks.map(b=>b.name.toLowerCase()));while(names.has(('Bank '+n).toLowerCase()))n++;
 return {...m,activeBank:m.banks.length,banks:[...m.banks,blankBank('Bank '+n)]};
}
export function renameBank(m,name){
 const v=named(name);if(m.banks.some((b,i)=>i!==m.activeBank&&b.name.toLowerCase()===v.toLowerCase()))throw Error('That bank name is already used');
 return withBank(m,{...currentBank(m),name:v});
}
export function deleteBank(m){
 if(m.banks.length===1)throw Error('Keep at least one registration bank');
 const banks=m.banks.filter((_,i)=>i!==m.activeBank);return {...m,banks,activeBank:Math.min(m.activeBank,banks.length-1)};
}
export function saveSlot(m,i,setup,name){
 i=slotIndex(i);if(!object(setup))throw Error('Invalid registration setup');
 const b=currentBank(m),slots=[...b.slots];slots[i]={id:slots[i]?.id??registrationId('slot'),name:named(name??slots[i]?.name??'Registration '+(i+1)),setup:clone(setup)};
 return withBank(m,{...b,slots});
}
export function renameSlot(m,i,name){
 i=slotIndex(i);const b=currentBank(m),slots=[...b.slots];if(!slots[i])throw Error('Save this slot first');
 slots[i]={...slots[i],name:named(name)};return withBank(m,{...b,slots});
}
export function clearSlot(m,i){
 i=slotIndex(i);const b=currentBank(m),slots=[...b.slots];slots[i]=null;
 return withBank(m,{...b,slots,sequence:b.sequence.filter(n=>n!==i),cursor:-1});
}
export function setFreeze(m,enabled,categories=m.freeze.categories){
 return {...m,freeze:{enabled:!!enabled,categories:[...new Set(categories.filter(k=>FREEZE_CATEGORIES.some(([id])=>id===k)))]}};
}
export function appendSequence(m,i){
 i=slotIndex(i);const b=currentBank(m);if(!b.slots[i])throw Error('Save this slot first');if(b.sequence.length>=SEQUENCE_LIMIT)throw Error('Sequence is full');
 return withBank(m,{...b,sequence:[...b.sequence,i],cursor:-1});
}
export function removeSequence(m,i){
 const b=currentBank(m);if(!integer(i,0,b.sequence.length-1))throw Error('Invalid sequence position');
 return withBank(m,{...b,sequence:b.sequence.filter((_,j)=>j!==i),cursor:-1});
}
export function moveSequence(m,i,direction){
 const b=currentBank(m),j=i+direction;if(!integer(i,0,b.sequence.length-1)||!integer(j,0,b.sequence.length-1)||Math.abs(direction)!==1)return m;
 const sequence=[...b.sequence];[sequence[i],sequence[j]]=[sequence[j],sequence[i]];return withBank(m,{...b,sequence,cursor:-1});
}
export function resetSequence(m){return withBank(m,{...currentBank(m),cursor:-1})}
export function setSequenceWrap(m,wrap){return withBank(m,{...currentBank(m),wrap:!!wrap})}
export function stepSequence(m,direction){
 const b=currentBank(m);if(!b.sequence.length)return {memory:m,status:'empty',slot:null};
 if(direction!==1&&direction!==-1)throw Error('Invalid sequence direction');
 let cursor=b.cursor===-1?(direction>0?0:b.sequence.length-1):b.cursor+direction,status='recall';
 if(cursor<0||cursor>=b.sequence.length){if(!b.wrap)return {memory:m,status:direction>0?'complete':'beginning',slot:null};cursor=direction>0?0:b.sequence.length-1;status='wrapped'}
 return {memory:withBank(m,{...b,cursor}),status,slot:b.sequence[cursor]};
}
const fields={
 voices:['drumKit'],
 style:['style','userStyle','tempo','variation','dynamics','custom','otsLink','otsSnapshot','autoFill'],
 mixer:['master','reverb','delay','deckPrefs','masterFX'],
 accompaniment:['acmp','metro','loop','pads'],
 keyboard:['transpose','octave','tune','scale','split','splitEnabled','keyTouchMode','keyTouchCurve','keyFixedVelocity','touchAftertouch','fingering','sustain','harmony','arpeggio','keyboardFX','mono'],
 midi:['midiPrefs'],
 vocal:['vocalPrefs'],
};
const partFields={voices:['voice','enabled','octave','patch','patchName','expression','sample','multisample'],mixer:['volume','pan','muted','solo','mix','compressor','modInsert']};
function assignFields(target,source,keys){for(const key of keys){if(Object.hasOwn(source,key)&&source[key]!==undefined)target[key]=clone(source[key]);else delete target[key]}}
export function registrationRecall(current,saved,freeze){
 const target=clone(saved);target.patchBank=clone(current.patchBank||[]);target.scaleBank=clone(current.scaleBank||[]);target.otsOverrides=clone(current.otsOverrides||{});target.sampleBank=current.sampleBank||[];target.multisampleBank=clone(current.multisampleBank||[]);
 if(!freeze?.enabled)return target;
 for(const category of freeze.categories||[]){
  if(fields[category])assignFields(target,current,fields[category]);
  if(partFields[category]&&Array.isArray(target.parts)&&Array.isArray(current.parts))for(let i=0;i<target.parts.length;i++)if(current.parts[i])assignFields(target.parts[i],current.parts[i],partFields[category]);
 }
 return target;
}

// Portable bank files carry setup snapshots and content-bound local sample
// references only, not PCM, global libraries, session state or stable IDs.
export const REGISTRATION_BANK_FILE_LIMIT=6*1024*1024;
const withoutGlobalSetup=x=>{if(!object(x))throw Error('Invalid registration setup');const {sampleBank,multisampleBank,patchBank,scaleBank,otsOverrides,...rest}=x;return rest};
function standaloneSetup(x,validateSetup){if(typeof validateSetup!=='function')throw Error('Registration setup validator required');return withoutGlobalSetup(validateSetup(withoutGlobalSetup(x)))}
function portableBank(raw,validateSetup){
 const b=validateRegistrationMemory({banks:[raw],activeBank:0,freeze:{enabled:false,categories:[]}},x=>standaloneSetup(x,validateSetup)).banks[0];
 return {name:b.name,slots:b.slots.map(s=>s?{name:s.name,setup:s.setup}:null),sequence:b.sequence,cursor:-1,wrap:b.wrap};
}
function bankDependencies(bank,assets){
 const refs=new Map(),byId=new Map(assets.map(a=>[a.id,a]));
 function visit(x){if(!x||typeof x!=='object')return;if(Array.isArray(x)){for(const child of x)visit(child);return}
  if(x.sample?.id){const id=x.sample.id,a=byId.get(id);if(!a||!sampleFingerprint(a))throw Error('Missing local sample '+id+' · import its matching sample file first');
   const fingerprint=sampleFingerprint(a);if(x.fingerprint!==undefined&&x.fingerprint!==fingerprint||x.rate!==undefined&&x.rate!==a.rate||x.frames!==undefined&&x.frames!==a.frames)throw Error('Changed local sample '+id+' · exact original audio required');
   refs.set(id,{id,fingerprint,rate:a.rate,frames:a.frames});
  }
  for(const child of Object.values(x))visit(child)
 }
 for(const slot of bank.slots)if(slot)visit(slot.setup);return [...refs.values()].sort((a,b)=>a.id.localeCompare(b.id))
}
function validateDependencyList(raw){
 if(!Array.isArray(raw)||raw.length>8)throw Error('Invalid registration audio references');
 const ids=new Set();return raw.map(x=>{if(!object(x)||!stableRegistrationId(x.id)||ids.has(x.id)||typeof x.fingerprint!=='string'||!(/^[a-f0-9]{64}$/).test(x.fingerprint)||!integer(x.rate,8000,48000)||!integer(x.frames,1,x.rate*5))throw Error('Invalid registration audio reference');ids.add(x.id);return {id:x.id,fingerprint:x.fingerprint,rate:x.rate,frames:x.frames}}).sort((a,b)=>a.id.localeCompare(b.id))
}
export function registrationBankFile(memory,index,assets,validateSetup){
 const bank=portableBank(memory.banks[bankIndex(memory,index)],validateSetup);
 return {format:'gozie-registration-bank',version:1,bank,dependencies:bankDependencies(bank,assets)};
}
export function importRegistrationBank(memory,raw,assets,validateSetup){
 if(memory.banks.length>=BANK_LIMIT)throw Error('Eight banks maximum · no existing bank was replaced');
 if(raw?.format!=='gozie-registration-bank'||raw.version!==1||!object(raw.bank))throw Error('Invalid GOZIE registration bank file');
 const bank=portableBank(raw.bank,validateSetup),expected=validateDependencyList(raw.dependencies),actual=bankDependencies(bank,assets);
 if(JSON.stringify(expected)!==JSON.stringify(actual))throw Error('Registration audio identity mismatch · import the exact local sample files first');
 const names=new Set(memory.banks.map(b=>b.name.toLowerCase()));let name=bank.name,n=2;
 while(names.has(name.toLowerCase())){const suffix=' ('+n+++')';name=bank.name.slice(0,40-suffix.length)+suffix}
 // Always fresh IDs: copying/importing cannot redirect existing setlists.
 const used=new Set(memory.banks.flatMap(b=>[b.id,...b.slots.filter(Boolean).map(s=>s.id)]));
 const fresh=prefix=>{let id;do{id=registrationId(prefix)}while(used.has(id));used.add(id);return id};
 const imported={...bank,id:fresh('bank'),name,slots:bank.slots.map(s=>s?{...s,id:fresh('slot')}:null)};
 return {...memory,banks:[...memory.banks,imported],activeBank:memory.banks.length};
}
