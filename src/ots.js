import {normalizeMultisample} from './multisample.js?v=42';
import {normalizeSampleMapping} from './sample-instruments.js?v=42';
// One Touch Settings select original factory voice palettes. Each slot is an
// independent snapshot of the three right-hand voice parts, not the style rhythm.
import {VOICES,defaultParts,STYLES} from './music.js?v=42';
import {resolvePatch,PATCH_PARAMS,MODELS,WAVES} from './voice-editor.js?v=42';
const clone=x=>JSON.parse(JSON.stringify(x)),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,num=(n,a,b)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b;
const PALETTES=[
 [0,9,22,6],[0,37,19,43],[0,3,24,26],[3,21,40,13],[6,41,19,17],[15,0,42,24],
 [0,36,45,21],[3,40,43,30],[0,39,42,16],[26,13,27,24],[0,23,36,41],[0,37,39,42],
 [37,22,19,41],[36,40,42,22],[26,27,13,25],[13,24,26,31],[3,40,43,45],[41,6,17,19],
 [36,42,45,3],[19,44,23,11],[3,43,30,40],[39,16,42,15],[37,36,32,45],[24,25,34,42]
];
const slotNames=['Solo','Texture','Layered','Full stage'];
export function factoryOTS(id,index){
 const palette=PALETTES[id]||PALETTES[0],p=defaultParts().slice(0,3).map((x,i)=>({voice:x.voice,enabled:i===0,volume:x.volume,octave:0}));
 p[0].voice=palette[index]??palette[0];p[0].volume=.8;p[1].voice=index===0?15:palette[(index+1)%4];p[1].enabled=index>=1;p[1].volume=index===1?.34:.48;p[2].voice=palette[(index+2)%4];p[2].enabled=index===3;p[2].volume=.35;
 return {name:slotNames[index],parts:p};
}
export function normalizeOTSSlot(raw){
 if(!raw||typeof raw.name!=='string'||!raw.name.trim()||raw.name.length>40||!Array.isArray(raw.parts)||raw.parts.length!==3)throw Error('Invalid OTS slot');
 return {name:raw.name.trim(),parts:raw.parts.map(p=>{
  if(!p||!int(p.voice,0,VOICES.length-1)||typeof p.enabled!=='boolean'||!num(p.volume,0,1)||!int(p.octave,-4,4))throw Error('Invalid OTS voice part');
  const out={voice:p.voice,enabled:p.enabled,volume:p.volume,octave:p.octave};
  if(p.patch){if(typeof p.patch!=='object'||Array.isArray(p.patch))throw Error('Invalid OTS patch');for(const [k,[lo,hi]] of Object.entries(PATCH_PARAMS))if(Object.hasOwn(p.patch,k)&&!num(p.patch[k],lo,hi))throw Error('Invalid OTS patch parameter');if(p.patch.model!==undefined&&!MODELS.includes(p.patch.model)||p.patch.wave!==undefined&&!WAVES.includes(p.patch.wave)||p.patch.wave2!==undefined&&!WAVES.includes(p.patch.wave2))throw Error('Invalid OTS patch model');out.patch=resolvePatch(p.voice,p.patch)}
  if(Object.hasOwn(p,'sample')){if(Object.hasOwn(p,'multisample'))throw Error('Conflicting OTS sample modes');out.sample=normalizeSampleMapping(p.sample)}if(Object.hasOwn(p,'multisample'))out.multisample=normalizeMultisample(p.multisample);if(p.patchName){if(typeof p.patchName!=='string'||p.patchName.length>48)throw Error('Invalid OTS patch name');out.patchName=p.patchName}return out
 })};
}
export function normalizeOTSBank(raw){if(!Array.isArray(raw)||raw.length!==4)throw Error('Invalid OTS bank');return raw.map(x=>x==null?null:normalizeOTSSlot(x))}
export function normalizeOTSOverrides(raw){if(raw==null)return {};if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid OTS overrides');const out={};for(const [key,slots] of Object.entries(raw)){const id=Number(key);if(!int(id,0,STYLES.length-1)||String(id)!==key)throw Error('Invalid OTS style');out[key]=normalizeOTSBank(slots)}return out}
export function normalizeOTSSnapshot(raw){if(raw==null)return null;if(!int(raw.factory,0,STYLES.length-1))throw Error('Invalid OTS snapshot');return {factory:raw.factory,slots:normalizeOTSBank(raw.slots)}}
export function resolvedOTS(state){
 const id=state.userStyle?.sourceFactory??state.style,bank=state.userStyle?state.userStyle.ots:state.otsSnapshot?.factory===id?state.otsSnapshot.slots:state.otsOverrides?.[id];return Array.from({length:4},(_,i)=>clone(bank?.[i]??factoryOTS(id,i)))
}
export function captureOTS(state,name){return normalizeOTSSlot({name,parts:state.parts.slice(0,3).map(p=>({...p,octave:p.octave??0}))})}
export function applyOTS(state,index){const slot=resolvedOTS(state)[index];if(!slot)throw Error('Invalid OTS index');const parts=state.parts.map((p,i)=>{if(i>=3)return p;const next={...p,...slot.parts[i]};if(!slot.parts[i].patch)delete next.patch;if(!slot.parts[i].patchName)delete next.patchName;if(!slot.parts[i].sample)delete next.sample;if(!slot.parts[i].multisample)delete next.multisample;return next});return {...state,parts}}
export function saveOTS(state,index,slot){if(!int(index,0,3))throw Error('Invalid OTS index');const value=slot==null?null:normalizeOTSSlot(slot),id=state.userStyle?.sourceFactory??state.style;
 if(state.userStyle){const ots=resolvedOTS(state);ots[index]=value??factoryOTS(id,index);return {...state,userStyle:{...state.userStyle,ots}}}
 const slots=clone(state.otsOverrides?.[id]??Array(4).fill(null));slots[index]=value;const snapshot=state.otsSnapshot?.factory===id?resolvedOTS(state):null;if(snapshot)snapshot[index]=value??factoryOTS(id,index);return {...state,otsOverrides:{...state.otsOverrides,[id]:slots},otsSnapshot:snapshot?{factory:id,slots:snapshot}:null}
}
