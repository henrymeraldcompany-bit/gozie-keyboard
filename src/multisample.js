// Named zone definitions contain only local immutable asset references and
// mapping preferences; no PCM duplication. Velocity blend uses at most two zones.
import {normalizeSampleMapping} from './sample-instruments.js?v=68';
import {sampleFingerprint} from './sample-fingerprint.js?v=68';
export const MULTISAMPLE_LIMIT=16,MULTISAMPLE_ZONE_LIMIT=16,MULTISAMPLE_FILE_LIMIT=100000;
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,require=(ok,message='Invalid multisample instrument')=>{if(!ok)throw Error(message)},clone=x=>JSON.parse(JSON.stringify(x));
export const multiId=prefix=>prefix+'_'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
export const newMultisample=()=>({id:multiId('multi'),name:'New multisample',mode:'priority',zones:[]});
export function zoneFromAsset(asset){return {id:multiId('zone'),sample:{...asset.mapping},fingerprint:sampleFingerprint(asset),velocityLow:1,velocityHigh:127}}
function normalizeZoneMapping(raw){require(raw&&int(raw.root,0,127)&&int(raw.low,0,127)&&int(raw.high,raw.low,127)&&Math.abs(raw.low-raw.root)<=48&&Math.abs(raw.high-raw.root)<=48,'Invalid multisample key zone/root');const mapping=normalizeSampleMapping({...raw,low:Math.min(raw.low,raw.root),high:Math.max(raw.high,raw.root)});return {...mapping,low:raw.low,high:raw.high}}
export function normalizeMultisample(raw){
 require(raw&&validId(raw.id)&&typeof raw.name==='string'&&raw.name.trim()&&raw.name.length<=48&&['priority','roundRobin','velocityBlend'].includes(raw.mode)&&Array.isArray(raw.zones)&&raw.zones.length>=1&&raw.zones.length<=MULTISAMPLE_ZONE_LIMIT);
 const zones=raw.zones.map(z=>{require(z&&validId(z.id)&&typeof z.fingerprint==='string'&&/^[a-f0-9]{64}$/.test(z.fingerprint)&&int(z.velocityLow,1,127)&&int(z.velocityHigh,z.velocityLow,127),'Invalid multisample zone');return {id:z.id,sample:normalizeZoneMapping(z.sample),fingerprint:z.fingerprint,velocityLow:z.velocityLow,velocityHigh:z.velocityHigh}});
 require(new Set(zones.map(z=>z.id)).size===zones.length,'Duplicate multisample zone identity');if(raw.mode==='velocityBlend')validateVelocityBlend(zones);return {id:raw.id,name:raw.name.trim(),mode:raw.mode,zones}
}
// Only distinct adjacent velocity bands may overlap on any shared key.
// Reject three-way intersections, identical/nested bands and zero-width fades.
function validateVelocityBlend(zones){
 for(let i=0;i<zones.length;i++)for(let j=i+1;j<zones.length;j++){
  const a=zones[i],b=zones[j],kl=Math.max(a.sample.low,b.sample.low),kh=Math.min(a.sample.high,b.sample.high),vl=Math.max(a.velocityLow,b.velocityLow),vh=Math.min(a.velocityHigh,b.velocityHigh);
  if(kl>kh||vl>vh)continue;
  const [lo,hi]=a.velocityLow<b.velocityLow?[a,b]:[b,a];
  require(lo.velocityLow<hi.velocityLow&&lo.velocityHigh<hi.velocityHigh&&vl<vh,'Velocity blend requires two rising bands with at least two overlapping velocity values');
  for(let k=j+1;k<zones.length;k++){const c=zones[k];require(Math.max(kl,c.sample.low)>Math.min(kh,c.sample.high)||Math.max(vl,c.velocityLow)>Math.min(vh,c.velocityHigh),'Velocity blend cannot overlap three zones on one key and velocity')}
 }
}
export function normalizeMultisampleBank(raw=[]){require(Array.isArray(raw)&&raw.length<=MULTISAMPLE_LIMIT,'Multisample bank limit: 16 instruments');const out=raw.map(normalizeMultisample);require(new Set(out.map(x=>x.id)).size===out.length&&new Set(out.map(x=>x.name.toLowerCase())).size===out.length,'Duplicate multisample identity/name');return out}
export function zoneAsset(zone,bank=[]){const asset=bank.find(a=>a.id===zone.sample.id);return !asset?{status:'missing',asset:null}:sampleFingerprint(asset)!==zone.fingerprint?{status:'mismatch',asset:null}:{status:'ready',asset}}
export function multisampleProblems(instrument,bank){return instrument.zones.map((zone,index)=>({index,...zoneAsset(zone,bank)})).filter(z=>z.status!=='ready')}
export function requireMultiAssets(instrument,bank){const p=multisampleProblems(instrument,bank);require(!p.length,'Missing or changed local sample in zone '+(p[0]?.index+1)+' · import the matching original asset');return instrument}
export function matchingZones(instrument,note,velocity){
 if(!Number.isInteger(note)||note<0||note>127||!Number.isFinite(velocity)||velocity<=0)return [];const vel=Math.max(1,Math.min(127,Math.round(velocity*127)));return instrument.zones.filter(z=>note>=z.sample.low&&note<=z.sample.high&&vel>=z.velocityLow&&vel<=z.velocityHigh)
}
export function resolveMultisample(instrument,bank,note,velocity,cursor=0){
 const candidates=matchingZones(instrument,note,velocity);if(!candidates.length)return {status:'unmapped',asset:null,zone:null,nextCursor:cursor};
 if(instrument.mode==='velocityBlend'){
  if(candidates.length>2)return {status:'invalid',asset:null,zone:null,nextCursor:cursor};
  const sorted=[...candidates].sort((a,b)=>a.velocityLow-b.velocityLow),v=Math.round(velocity*127);
  let weights=[1];if(sorted.length===2){
   const [a,b]=sorted,span=a.velocityHigh-b.velocityLow;if(span<=0||a.velocityLow>=b.velocityLow||a.velocityHigh>=b.velocityHigh)return {status:'invalid',asset:null,zone:null,nextCursor:cursor};
   const x=Math.max(0,Math.min(1,(v-b.velocityLow)/span));weights=[1-x,x];
  }
  const layers=sorted.map((zone,i)=>({zone,weight:weights[i],...zoneAsset(zone,bank)})).filter(x=>x.weight>0);
  const bad=layers.find(x=>x.status!=='ready');if(bad)return {...bad,asset:null,layers:[],nextCursor:cursor};
  return {...layers[0],layers,nextCursor:cursor};
 }
 const rr=instrument.mode==='roundRobin'&&candidates.length>1,zone=candidates[rr?cursor%candidates.length:0];return {...zoneAsset(zone,bank),zone,nextCursor:rr?(cursor+1)%0x7fffffff:cursor}
}
export function saveMultisample(bank,draft,assets,{replace=false}={}){
 const value=requireMultiAssets(normalizeMultisample(draft),assets),i=bank.findIndex(x=>x.id===value.id);
 require(replace?i>=0:i<0,replace?'Saved instrument is missing':'Instrument already saved; use Update or Save as copy');
 require(!bank.some((x,j)=>j!==i&&x.name.toLowerCase()===value.name.toLowerCase()),'Instrument name already used');require(replace||bank.length<MULTISAMPLE_LIMIT,'Multisample bank full (16 instruments)');
 return replace?bank.map((x,j)=>j===i?value:x):[...bank,value]
}
const uniqueName=(bank,name)=>{let x=name,i=2;while(bank.some(a=>a.name.toLowerCase()===x.toLowerCase())){const suffix=' ('+i+++')';x=name.slice(0,48-suffix.length)+suffix}return x};
export function copyMultisample(bank,draft,assets){const value={...clone(draft),id:multiId('multi'),name:uniqueName(bank,draft.name.trim()||'Multisample')};return saveMultisample(bank,value,assets)}
export function multisampleFile(draft,assets){return {format:'gozie-multisample-instrument',version:1,instrument:requireMultiAssets(normalizeMultisample(draft),assets)}}
export function importMultisample(bank,raw,assets){require(raw?.format==='gozie-multisample-instrument'&&raw.version===1,'Invalid GOZIE multisample file');const value=requireMultiAssets(normalizeMultisample(raw.instrument),assets);return saveMultisample(bank,{...value,id:bank.some(x=>x.id===value.id)?multiId('multi'):value.id,name:uniqueName(bank,value.name)},assets)}
