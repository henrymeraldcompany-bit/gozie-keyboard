// Local explicitly assigned, beat-counted WAV audio accompaniment. No music
// source library, URL fetching, note generation, chord/pitch reconstruction.
import {sampleFingerprint} from './sample-fingerprint.js?v=58';
export const AUDIO_STYLE_RATE_LIMIT=[.25,4],AUDIO_STYLE_BPM_LIMIT=[20,300];
const object=x=>x&&typeof x==='object'&&!Array.isArray(x),num=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b,int=(x,a,b)=>Number.isInteger(x)&&num(x,a,b);
const idOK=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
export const audioStyleBeatChoices=meter=>[1,2,3,4].filter(n=>meter%n===0);
export const audioStyleSourceBPM=x=>60*x.beats*x.rate/x.frames;
export function normalizeAudioStyle(raw,meter){
 if(!object(raw)||!object(raw.sample)||!idOK(raw.sample.id)||typeof raw.fingerprint!=='string'||!(/^[a-f0-9]{64}$/.test(raw.fingerprint))||!int(raw.rate,8000,48000)||!int(raw.frames,1,raw.rate*5)||!audioStyleBeatChoices(meter).includes(raw.beats)||!num(raw.level,0,1))throw Error('Invalid Audio Style mapping');
 const out={sample:{id:raw.sample.id},fingerprint:raw.fingerprint,rate:raw.rate,frames:raw.frames,beats:raw.beats,level:raw.level};
 if(!num(audioStyleSourceBPM(out),...AUDIO_STYLE_BPM_LIMIT))throw Error('Audio source tempo must be 20–300 BPM; choose a matching beat count');
 return out;
}
export function assignAudioStyle(asset,beats,level,meter){if(!asset)throw Error('Choose a local WAV sample');return normalizeAudioStyle({sample:{id:asset.id},fingerprint:sampleFingerprint(asset),rate:asset.rate,frames:asset.frames,beats,level},meter)}
export function audioStyleAsset(mapping,bank=[]){if(!mapping)return null;const asset=bank.find(x=>x.id===mapping.sample.id);return asset&&asset.rate===mapping.rate&&asset.frames===mapping.frames&&sampleFingerprint(asset)===mapping.fingerprint?asset:null}
export function audioStyleBeat(mapping,bank,beat,bpm,meter){
 if(!mapping)return {status:'empty'};let m;try{m=normalizeAudioStyle(mapping,meter)}catch{return {status:'invalid'}}
 if(!int(beat,0,meter-1)||!num(bpm,20,300))return {status:'invalid'};
 const asset=audioStyleAsset(m,bank);if(!asset)return {status:'missing'};const sourceBPM=audioStyleSourceBPM(m),rate=bpm/sourceBPM;if(!num(rate,...AUDIO_STYLE_RATE_LIMIT))return {status:'rate'};
 const i=beat%m.beats,first=Math.round(i*m.frames/m.beats),end=Math.round((i+1)*m.frames/m.beats);
 return {status:'ready',asset,rate,offset:first/m.rate,duration:(end-first)/m.rate,outputDuration:60/bpm,level:m.level,sourceBPM};
}
// Style-only JSON contains identity references, never the sample audio.
// Group by full expected identity (not just ID or content fingerprint).
// This is a read-only report; audioStyleAsset remains the playback authority.
export function audioStyleDependencies(custom,bank=[]){
 const grouped=new Map(),ids=new Map();
 for(const [bar,m] of Object.entries(custom?.audioSections||{})){
  const id=m.sample.id,key=JSON.stringify([id,m.fingerprint,m.rate,m.frames]);
  let row=grouped.get(key);if(!row){
   const sameId=bank.find(x=>x.id===id),match=audioStyleAsset(m,bank);
   row={id,fingerprint:m.fingerprint,rate:m.rate,frames:m.frames,name:match?.name??null,localName:sameId?.name??null,status:match?'ready':sameId?'mismatch':'missing',bars:[]};grouped.set(key,row);
   if(!ids.has(id))ids.set(id,new Set());ids.get(id).add(key);
  }
  row.bars.push(bar);
 }
 const entries=[...grouped.values()].map(row=>({...row,conflict:ids.get(row.id).size>1}));
 const missing=entries.filter(x=>x.status==='missing'),mismatched=entries.filter(x=>x.status==='mismatch'),sum=rows=>rows.reduce((n,x)=>n+x.bars.length,0);
 return {entries,unique:entries.length,totalBars:sum(entries),missingAssets:missing.length,mismatchedAssets:mismatched.length,missingBars:sum(missing),mismatchedBars:sum(mismatched),unavailableAssets:missing.length+mismatched.length,unavailableBars:sum(missing)+sum(mismatched),conflictingIds:[...ids].filter(([,keys])=>keys.size>1).map(([id])=>id)};
}
