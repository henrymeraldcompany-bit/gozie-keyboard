import {Synth} from './audio.js?v=68';
import {sanitizeSong,tempoTimeline,tickToSeconds,songDuration,gmVoice} from './sequencer.js?v=68';
import {clamp} from './music.js?v=68';
export const WAV_SAMPLE_RATE=44100,MAX_RENDER_SECONDS=180,MAX_RENDER_NOTES=4000;
export function encodePCM16(channels,sampleRate=WAV_SAMPLE_RATE){
 if(!Array.isArray(channels)||![1,2].includes(channels.length)||!channels[0]?.length||channels.some(x=>x.length!==channels[0].length)||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Invalid PCM data');
 const count=channels.length,frames=channels[0].length,size=frames*count*2;if(size>0xffffffff-36)throw Error('WAV file too large');
 const bytes=new Uint8Array(44+size),view=new DataView(bytes.buffer),str=(at,s)=>{for(let i=0;i<s.length;i++)bytes[at+i]=s.charCodeAt(i)};
 str(0,'RIFF');view.setUint32(4,size+36,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,count,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*count*2,true);view.setUint16(32,count*2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,size,true);
 let offset=44;for(let i=0;i<frames;i++){for(const channel of channels){const n=Number.isFinite(channel[i])?clamp(channel[i],-1,1):0;view.setInt16(offset,Math.round(n*(n<0?32768:32767)),true);offset+=2}}
 return bytes;
}
export function planAudioRender(input,selectedChannel=null){
 const song=sanitizeSong(input);if(selectedChannel!==null&&(!Number.isInteger(selectedChannel)||selectedChannel<0||selectedChannel>15))throw Error('Invalid channel');
 const timeline=tempoTimeline(song.tempos),solo=song.tracks.some(p=>p.solo),tracks=song.tracks.map((p,i)=>({...p,enabled:true,muted:selectedChannel===null?p.muted||(solo&&!p.solo):i!==selectedChannel,solo:false}));
 const events=song.events.filter(e=>!tracks[e.channel].muted).map(e=>({note:e.note,channel:e.channel,velocity:e.velocity/127,voice:tracks[e.channel].override&&(tracks[e.channel].sample||tracks[e.channel].multisample)?undefined:tracks[e.channel].override?tracks[e.channel].voice:gmVoice(e.program),when:.05+tickToSeconds(e.tick,timeline),duration:Math.max(.025,tickToSeconds(e.tick+e.length,timeline)-tickToSeconds(e.tick,timeline))})).sort((a,b)=>a.when-b.when);
 if(!events.length)throw Error('No audible notes to export');if(events.length>MAX_RENDER_NOTES)throw Error('WAV render limited to 4,000 notes; use MIDI for larger songs');
 const seconds=tickToSeconds(songDuration(song),timeline)+3;
 if(seconds>MAX_RENDER_SECONDS)throw Error('WAV render limited to 3 minutes; export MIDI for longer songs');
 return {seconds,tracks,events,frames:Math.ceil(seconds*WAV_SAMPLE_RATE)};
}
export async function renderSequenceWAV(input,state,selectedChannel=null){
 const plan=planAudioRender(input,selectedChannel),AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)throw Error('Offline audio export is unavailable in this browser');
 const c=new AC(2,plan.frames,WAV_SAMPLE_RATE),synth=new Synth(),scene={...state,parts:[...state.parts.map(p=>({...p,enabled:false,solo:false})),...plan.tracks]};
 await synth.init(scene,c);synth.updateSong(plan.tracks);
 for(const e of plan.events){const part=e.channel+10;if(e.channel===9)synth.drum(e.note,e.velocity,e.when,Math.max(.06,Math.min(.6,e.duration)),part,'render');else synth.note(part,e.note,e.velocity,scene,{when:e.when,duration:e.duration,voice:e.voice,group:'render'})}
 const buffer=await c.startRendering();
 return encodePCM16([buffer.getChannelData(0),buffer.getChannelData(1)],buffer.sampleRate);
}

// Store-only standard ZIP (UTF-8 names, CRC-32, no dependencies). Each
// rendered WAV is a separate Blob part; no second aggregate byte buffer.
export const MAX_STEM_ARCHIVE_BYTES=64*1024*1024;
const CRC_TABLE=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=(c>>>8)^CRC_TABLE[(c^b)&255];return (c^0xffffffff)>>>0}
export function stemArchiveInfo(input){
 const song=sanitizeSong(input),channels=[...new Set(song.events.map(x=>x.channel))].sort((a,b)=>a-b);
 if(!channels.length)throw Error('No notes to export');if(song.events.length>MAX_RENDER_NOTES)throw Error('Stem archive limited to 4,000 total notes');
 const plan=planAudioRender(song,channels[0]),bytesPerStem=44+plan.frames*4;
 const capacity=Math.min(channels.length,Math.floor((MAX_STEM_ARCHIVE_BYTES-65536)/bytesPerStem));
 return {song,channels,frames:plan.frames,bytesPerStem,capacity};
}
export function planStemArchive(input,selected=null){
 const info=stemArchiveInfo(input),channels=selected===null?info.channels:selected;
 if(!Array.isArray(channels)||!channels.length||new Set(channels).size!==channels.length||channels.some(x=>!info.channels.includes(x)))throw Error('Choose distinct nonempty MIDI channels');
 if(channels.length>info.capacity)throw Error('Stem archive exceeds 64 MiB; choose stem channels or export individual channels instead');
 return {...info,channels:[...channels].sort((a,b)=>a-b),estimatedBytes:channels.length*info.bytesPerStem+65536};
}
export function storeZip(files){
 if(!Array.isArray(files)||!files.length||files.length>17)throw Error('Invalid ZIP entry count');
 const encoder=new TextEncoder(),parts=[],central=[],names=new Set();let offset=0,centralSize=0;
 for(const entry of files){
  const {name,bytes}=entry;if(typeof name!=='string'||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(name)||names.has(name)||!(bytes instanceof Uint8Array))throw Error('Invalid ZIP entry');names.add(name);
  const n=encoder.encode(name),crc=crc32(bytes),length=bytes.length,local=new Uint8Array(30+n.length),l=new DataView(local.buffer);
  l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,length,true);l.setUint32(22,length,true);l.setUint16(26,n.length,true);local.set(n,30);
  const record=new Uint8Array(46+n.length),r=new DataView(record.buffer);r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);r.setUint16(6,20,true);r.setUint16(8,0x800,true);r.setUint16(14,33,true);r.setUint32(16,crc,true);r.setUint32(20,length,true);r.setUint32(24,length,true);r.setUint16(28,n.length,true);r.setUint32(42,offset,true);record.set(n,46);
  parts.push(local,bytes);central.push(record);offset+=local.length+length;centralSize+=record.length;
  if(offset+centralSize+22>MAX_STEM_ARCHIVE_BYTES)throw Error('Stem archive exceeds 64 MiB');
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 return new Blob([...parts,...central,end],{type:'application/zip'});
}
export async function renderStemArchive(input,state,{selectedChannels=null,cancelled=()=>false,onProgress=()=>{}}={}){
 const plan=planStemArchive(input,selectedChannels),files=[],check=()=>{if(cancelled())throw new Error('Stem export canceled')};check();
 for(const channel of plan.channels){
  check();onProgress(files.length,plan.channels.length,channel+1);
  // Give the UI a chance to paint progress/cancel before starting each render.
  await new Promise(resolve=>setTimeout(resolve,0));check();
  const bytes=await renderSequenceWAV(plan.song,state,channel);check();
  if(bytes.length!==plan.bytesPerStem)throw Error('Stem render alignment mismatch');
  files.push({name:'CH'+String(channel+1).padStart(2,'0')+'.wav',bytes});
 }
 onProgress(files.length,plan.channels.length,null);await new Promise(resolve=>setTimeout(resolve,0));check();
 const manifest={format:'gozie-aligned-stems',version:1,title:plan.song.name,sampleRate:WAV_SAMPLE_RATE,channels:2,bits:16,frames:plan.frames,leadInSeconds:.05,notes:'Each included MIDI channel is isolated regardless of mute/solo. Channel level, pan, voice, inserts, sends, master processing and shared timing are preserved. Independent effects and master dynamics mean stems are not guaranteed to sum exactly to the mix.',stems:files.map((f,i)=>({file:f.name,midiChannel:plan.channels[i]+1,noteCount:plan.song.events.filter(e=>e.channel===plan.channels[i]).length}))};
 files.push({name:'manifest.json',bytes:new TextEncoder().encode(JSON.stringify(manifest,null,2))});check();return storeZip(files);
}
