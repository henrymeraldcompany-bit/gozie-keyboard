import {staffClef,staffZoom} from './staff-score.js?v=68';
import {normalizeMultisample} from './multisample.js?v=68';
import {normalizeSampleMapping} from './sample-instruments.js?v=68';
import {resolveCompressor,resolveModInsert} from './dynamics-insert.js?v=68';
import {VOICES} from './music.js?v=68';
import {clamp,vlq} from './music.js?v=68';
import {defaultMeters,normalizeMeters,normalizeCues,decodeCueText,scoreChannel,MIDI_CUE_TYPES,MIDI_CUE_META,MAX_CUES} from './score.js?v=68';
export const PPQ=480,MAX_NOTES=12000,MAX_TICK=PPQ*4*2048;
const finite=n=>Number.isFinite(n);
export const gmVoice=p=>({4:3,24:9,33:12,68:44,71:43})[p]??[0,3,28,6,9,11,12,15,15,17,18,22,20,26,24,31][clamp(Math.floor(p/8),0,15)];
const GM_FOR_VOICE=[0,0,1,4,5,7,16,17,19,24,25,27,33,38,32,48,40,52,61,56,73,68,65,21,88,90,81,80,8,12,11,14];
export const voiceProgram=v=>({43:71,44:68,47:4,48:24,49:33,50:48,51:40,52:65,53:16,54:17,55:73,56:0,57:61,58:56,59:71,60:68})[v]??GM_FOR_VOICE[v]??0;
export const makeTrack=(ch,program=0)=>({name:ch===9?'Drums':'Channel '+(ch+1),program,voice:gmVoice(program),override:false,enabled:true,volume:.7,pan:0,octave:0,muted:false,solo:false});
export const newSong=(name='Untitled song')=>({name,ppq:PPQ,events:[],tempos:[{tick:0,us:500000}],meters:defaultMeters(),cues:[],scoreChannel:0,scoreMode:'editor',scoreNotation:'roll',scoreClef:'auto',scoreZoom:100,tracks:Array.from({length:16},(_,i)=>makeTrack(i))});
const isInt=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
export function normalizedTempos(tempos){
 const ordered=new Map([[0,500000]]);
 for(const t of tempos||[])if(isInt(t.tick,0,MAX_TICK)&&isInt(t.us,100000,6000000))ordered.set(t.tick,t.us);
 return [...ordered.entries()].sort((a,b)=>a[0]-b[0]).map(([tick,us])=>({tick,us}));
}
export function tempoTimeline(tempos,ppq=PPQ){
 let sec=0,prevTick=0,prevUs=500000;const result=[];
 for(const x of normalizedTempos(tempos)){sec+=(x.tick-prevTick)*prevUs/1e6/ppq;result.push({...x,sec});prevTick=x.tick;prevUs=x.us}
 return result;
}
function indexAt(points,v,field){let l=0,h=points.length;while(l+1<h){const m=(l+h)>>1;if(points[m][field]<=v)l=m;else h=m}return l}
export function tickToSeconds(tick,timeline,ppq=PPQ){const p=timeline[indexAt(timeline,Math.max(0,tick),'tick')];return p.sec+(Math.max(0,tick)-p.tick)*p.us/1e6/ppq}
export function secondsToTick(s,timeline,ppq=PPQ){const p=timeline[indexAt(timeline,Math.max(0,s),'sec')];return Math.round(p.tick+(Math.max(0,s)-p.sec)*1e6*ppq/p.us)}
export function songDuration(song){const notes=song.events.reduce((n,e)=>Math.max(n,e.tick+e.length),PPQ*4);return Math.min(MAX_TICK,(song.cues||[]).reduce((n,c)=>Math.max(n,c.tick+1),notes))}
export function sanitizeSong(input){
 if(!input||typeof input.name!=='string'||!Array.isArray(input.events)||input.events.length>MAX_NOTES||!Array.isArray(input.tempos)||input.tempos.length>2048||!Array.isArray(input.tracks)||input.tracks.length!==16)throw Error('Invalid song project');
 const s=newSong(input.name.trim().slice(0,80)||'Untitled song');s.tempos=normalizedTempos(input.tempos);s.meters=normalizeMeters(input.meters);s.cues=normalizeCues(input.cues);s.scoreChannel=scoreChannel(input.scoreChannel);s.scoreMode=input.scoreMode==='score'?'score':'editor';s.scoreNotation=input.scoreNotation==='staff'?'staff':'roll';s.scoreClef=staffClef(input.scoreClef);s.scoreZoom=staffZoom(input.scoreZoom);
 s.tracks=input.tracks.map((t,i)=>{if(!t||!isInt(t.program,0,127)||!isInt(t.voice,0,VOICES.length-1)||!finite(t.volume)||!finite(t.pan))throw Error('Invalid track');if(t.sample&&t.multisample)throw Error('Conflicting track sample modes');return {...makeTrack(i,t.program),name:typeof t.name==='string'?t.name.slice(0,40):'Channel '+(i+1),voice:t.voice,override:!!t.override,volume:clamp(t.volume,0,1),pan:clamp(t.pan,-1,1),muted:!!t.muted,solo:!!t.solo,...(Object.hasOwn(t,'compressor')?{compressor:resolveCompressor(t.compressor)}:{}),...(Object.hasOwn(t,'modInsert')?{modInsert:resolveModInsert(t.modInsert)}:{}),...(i!==9&&t.override&&Object.hasOwn(t,'sample')?{sample:normalizeSampleMapping(t.sample)}:{}),...(i!==9&&t.override&&Object.hasOwn(t,'multisample')?{multisample:normalizeMultisample(t.multisample)}:{})}});
 s.events=input.events.map((e,i)=>{if(!e||!isInt(e.tick,0,MAX_TICK)||!isInt(e.length,1,MAX_TICK)||e.tick+e.length>MAX_TICK||!isInt(e.note,0,127)||!isInt(e.velocity,1,127)||!isInt(e.channel,0,15))throw Error('Invalid note');return {id:i+1,tick:e.tick,length:e.length,note:e.note,velocity:e.velocity,channel:e.channel,program:isInt(e.program,0,127)?e.program:s.tracks[e.channel].program}});
 return s;
}
export function parseMIDI(bytes,name='Imported MIDI',{phrase=false}={}){
 const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);if(a.length>3e6||a.length<14)throw Error('MIDI file is too large or incomplete');
 const dv=new DataView(a.buffer,a.byteOffset,a.byteLength),is=(p,chars)=>chars.split('').every((c,i)=>a[p+i]===c.charCodeAt(0));
 if(!is(0,'MThd'))throw Error('Not a standard MIDI file');
 const header=dv.getUint32(4),format=dv.getUint16(8),count=dv.getUint16(10),division=dv.getUint16(12);
 if(header<6||header+8>a.length||format>1||!count||count>256||(format===0&&count!==1)||!division||(division&32768))throw Error('Only PPQ MIDI formats 0 and 1 are supported');
 let pos=8+header,total=0,orphanOff=0;const raw=[],tempoRaw=[],meterRaw=[],cueRaw=[],programChanges=[],trackNames=new Map(),trackChannels=new Map(),scale=t=>Math.round(t*PPQ/division);
 for(let track=0;track<count;track++){
  if(pos+8>a.length||!is(pos,'MTrk'))throw Error('Missing MIDI track');
  const end=pos+8+dv.getUint32(pos+4);pos+=8;if(end>a.length)throw Error('Truncated MIDI track');
  let tick=0,run=0,nameOfTrack='',active=new Map(),channelPrefix=null;const channels=new Set();const programs=new Uint8Array(16);
  const byte=()=>{if(pos>=end)throw Error('Truncated MIDI event');return a[pos++]};
  const variable=()=>{let v=0;for(let i=0;i<4;i++){const b=byte();v=(v<<7)|(b&127);if(!(b&128))return v}throw Error('Invalid MIDI variable length')};
  const close=(ch,n,endTick)=>{const key=ch*128+n,queue=active.get(key);if(!queue?.length){if(phrase)orphanOff++;return}const note=queue.shift();if(!queue.length)active.delete(key);const t=scale(note.tick),e=Math.max(t+1,scale(endTick));if(raw.length>=MAX_NOTES||e>MAX_TICK)throw Error('MIDI exceeds note or duration limit');raw.push({tick:t,length:e-t,note:n,velocity:note.velocity,channel:ch,program:note.program,sourceTrack:track,...(phrase?{sourceTick:note.tick,sourceLength:endTick-note.tick}:{})})};
  while(pos<end){
   if(++total>200000)throw Error('MIDI event limit exceeded');tick+=variable();if(scale(tick)>MAX_TICK)throw Error('MIDI duration limit exceeded');
   let status=byte(),first=null;
   if(status<128){if(!run)throw Error('Invalid MIDI running status');first=status;status=run}
   if(status===255){const type=byte(),len=variable(),start=pos;if(start+len>end)throw Error('Truncated meta event');if(type===81&&len===3){const us=(a[start]<<16)|(a[start+1]<<8)|a[start+2];if(us)tempoRaw.push({tick:scale(tick),us})}
   if(type===88&&len===4){if(meterRaw.length>=2048||a[start+1]>7||!a[start])throw Error('Unsupported MIDI time signature');meterRaw.push({tick:scale(tick),numerator:a[start],denominator:2**a[start+1],clocks:a[start+2],thirtyseconds:a[start+3]})}
   if(type===32&&len===1&&a[start]<16)channelPrefix=a[start];
   if(MIDI_CUE_TYPES[type]){if(cueRaw.length>=MAX_CUES)throw Error('MIDI text/cue limit exceeded');cueRaw.push({tick:scale(tick),type:MIDI_CUE_TYPES[type],text:decodeCueText(a.subarray(start,start+len)),channel:channelPrefix,sourceTrack:track})}
   if(type===3&&len<=512)nameOfTrack=new TextDecoder().decode(a.subarray(start,start+len)).replace(/[\x00-\x1f]/g,'').slice(0,40);pos+=len;if(type===47)break;continue}
   if(status===240||status===247){const len=variable();if(pos+len>end)throw Error('Truncated SysEx');pos+=len;run=0;continue}
   if(status<128||status>=240)throw Error('Unsupported MIDI system event');
   run=status;const kind=status&240,ch=status&15,d1=first??byte(),d2=kind===192||kind===208?null:byte();if(d1>127||d2!==null&&d2>127)throw Error('Invalid MIDI data');
   channels.add(ch);if(kind===192){programs[ch]=d1;programChanges.push({ch,tick:scale(tick),program:d1,track})}
   else if(kind===144&&d2>0){const key=ch*128+d1,q=active.get(key)||[];q.push({tick,velocity:d2,program:programs[ch]});active.set(key,q)}
   else if(kind===128||kind===144&&d2===0)close(ch,d1,tick);
  }
  if(phrase&&active.size)throw Error('MIDI has unclosed notes; phrase import will not infer missing note-offs');for(const [key,queue] of [...active])while(queue.length)close(key>>7,key&127,tick+division/4);
  trackNames.set(track,nameOfTrack);trackChannels.set(track,channels);pos=end;
 }
 const song=newSong(name.replace(/\.(mid|midi)$/i,''));
 // Format 1 normally uses one channel per track. Honor the earliest program
 // for each channel, then merge note programs and time stamps.
 programChanges.sort((a,b)=>a.tick-b.tick||a.track-b.track);
 for(let ch=0;ch<16;ch++){const p=programChanges.find(x=>x.ch===ch),n=raw.find(e=>e.channel===ch);song.tracks[ch]=makeTrack(ch,p?.program??n?.program??0);const label=n&&trackNames.get(n.sourceTrack);if(label&&ch!==9)song.tracks[ch].name=label}
 song.tempos=normalizedTempos(tempoRaw);song.meters=normalizeMeters(meterRaw);song.cues=normalizeCues(cueRaw.map(({sourceTrack,...cue})=>({...cue,channel:cue.channel??(trackChannels.get(sourceTrack)?.size===1?[...trackChannels.get(sourceTrack)][0]:null)})));song.events=raw.sort((x,y)=>x.tick-y.tick||x.channel-y.channel||x.note-y.note).map((e,i)=>{const {sourceTrack,...rest}=e;return {...rest,...(phrase?{sourceTrack}:{}),id:i+1}});
 song.scoreChannel=song.events[0]?.channel??song.cues.find(c=>c.channel!==null)?.channel??0;if(phrase){song.sourcePPQ=division;song.sourceTracks=[...trackNames].map(([id,name])=>({id,name}));song.orphanOff=orphanOff}return song;
}
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
const chunk=data=>[77,84,114,107,...u32(data.length),...data];
function trackBytes(events){let last=0,out=[];for(const e of events.sort((a,b)=>a.tick-b.tick||a.order-b.order)){out.push(...vlq(e.tick-last),...e.data);last=e.tick}out.push(0,255,47,0);return chunk(out)}
export function writeMIDI(song){
 const s=sanitizeSong(song),textEvent=c=>{const data=[...new TextEncoder().encode(c.text)];return {tick:c.tick,order:1.5,data:[255,MIDI_CUE_META[c.type],...vlq(data.length),...data]}},conductor=trackBytes([...s.tempos.map(t=>({tick:t.tick,order:0,data:[255,81,3,(t.us>>16)&255,(t.us>>8)&255,t.us&255]})),...s.meters.map(m=>({tick:m.tick,order:1,data:[255,88,4,m.numerator,Math.log2(m.denominator),m.clocks,m.thirtyseconds]})),...s.cues.filter(c=>c.channel===null).map(textEvent)]),tracks=[conductor];
 for(let ch=0;ch<16;ch++){
  const notes=s.events.filter(e=>e.channel===ch).sort((a,b)=>a.tick-b.tick),cues=s.cues.filter(c=>c.channel===ch);if(!notes.length&&!cues.length)continue;
  const info=s.tracks[ch],name=[...new TextEncoder().encode(info.name)],out=[{tick:0,order:0,data:[255,3,...vlq(name.length),...name]},...(cues.length?[{tick:0,order:.5,data:[255,32,1,ch]},...cues.map(textEvent)]:[])];
  let last=null;
  for(const n of notes){const program=info.override?voiceProgram(info.voice):n.program;if(program!==last&&ch!==9){out.push({tick:n.tick,order:1,data:[192+ch,program]});last=program}out.push({tick:n.tick,order:3,data:[144+ch,n.note,n.velocity]},{tick:n.tick+n.length,order:2,data:[128+ch,n.note,0]})}
  tracks.push(trackBytes(out));
 }
 return new Uint8Array([77,84,104,100,0,0,0,6,0,1,0,tracks.length,PPQ>>8,PPQ&255,...tracks.flat()]);
}
export const quantize=(song,channel,grid)=>({...song,events:song.events.map(e=>e.channel===channel?{...e,tick:Math.min(MAX_TICK-e.length,Math.round(e.tick/grid)*grid)}:e)});
export function fromQuickRecording(song){
 const s=newSong(song.name||'Performance'),tempo=clamp(Number(song.tempo)||120,20,300);s.tempos=[{tick:0,us:Math.round(60000000/tempo)}];s.events=(song.events||[]).slice(0,MAX_NOTES).map((e,i)=>({id:i+1,tick:Math.round(e.start*tempo*PPQ/60),length:Math.max(1,Math.round(e.duration*tempo*PPQ/60)),note:e.note,velocity:clamp(Math.round(e.velocity*127),1,127),channel:clamp(e.channel??0,0,15),program:0}));return sanitizeSong(s);
}

// Region edits use exact onset ticks, not visible/rounded score positions.
export function regionNotes(events,channel,start,end){
 if(!isInt(channel,0,15)||!isInt(start,0,MAX_TICK-1)||!isInt(end,start+1,MAX_TICK))throw Error('Choose an integer tick range: start < end');
 return events.filter(e=>e.channel===channel&&e.tick>=start&&e.tick<end);
}
export function copyRegion(events,channel,start,end){
 const notes=regionNotes(events,channel,start,end);
 if(!notes.length)throw Error('No note onsets in this region');
 return {channel,notes:notes.map(({tick,length,note,velocity,program})=>({offset:tick-start,length,note,velocity,program}))};
}
export function pasteRegion(events,channel,clip,tick,nextId){
 if(!isInt(channel,0,15)||!isInt(tick,0,MAX_TICK-1)||!clip?.notes?.length)throw Error('Copy a region and choose a valid paste tick');
 if((channel===9)!==(clip.channel===9))throw Error('Paste drums to drums, or melodic notes to a melodic channel');
 if(events.length+clip.notes.length>MAX_NOTES)throw Error('Paste would exceed the song note limit');
 if(!Number.isSafeInteger(nextId)||nextId<=events.reduce((m,e)=>Math.max(m,e.id),0)||!Number.isSafeInteger(nextId+clip.notes.length))throw Error('Invalid note identity');
 const additions=clip.notes.map((n,i)=>{
  const start=tick+n.offset;
  if(!isInt(n.offset,0,MAX_TICK-1)||!isInt(n.length,1,MAX_TICK)||!isInt(start,0,MAX_TICK-n.length)||!isInt(n.note,0,127)||!isInt(n.velocity,1,127)||!isInt(n.program,0,127))throw Error('Paste would extend beyond the song or has invalid notes');
  return {id:nextId+i,tick:start,length:n.length,note:n.note,velocity:n.velocity,program:n.program,channel};
 });
 // A new same-pitch overlap would make note-off identity ambiguous in SMF.
 const groups=new Map();
 for(const e of [...events.filter(e=>e.channel===channel),...additions]){
  if(!groups.has(e.note))groups.set(e.note,[]);groups.get(e.note).push(e);
 }
 for(const group of groups.values()){
  group.sort((a,b)=>a.tick-b.tick||a.id-b.id);
  let before=-1,pasted=-1;
  for(const e of group){const fresh=e.id>=nextId;if((fresh?Math.max(before,pasted):pasted)>e.tick)throw Error('Paste would overlap the same pitch on this channel');if(fresh)pasted=Math.max(pasted,e.tick+e.length);else before=Math.max(before,e.tick+e.length)}
 }
 return {events:[...events,...additions],count:additions.length,nextId:nextId+additions.length};
}
export function editRegion(events,channel,start,end,operation,amount=0){
 const notes=regionNotes(events,channel,start,end),ids=new Set(notes.map(e=>e.id));
 if(!notes.length)throw Error('No note onsets in this region');
 if(operation==='erase')return {events:events.filter(e=>!ids.has(e.id)),count:notes.length};
 if(operation==='transpose'){
  if(channel===9)throw Error('Transpose is unavailable for percussion');
  if(!isInt(amount,-127,127)||!amount)throw Error('Choose a nonzero integer semitone shift');
  if(notes.some(e=>!isInt(e.note+amount,0,127)))throw Error('Transpose would exceed MIDI pitch range');
 }else if(operation==='velocity'){
  if(!isInt(amount,-126,126)||!amount)throw Error('Choose a nonzero integer velocity offset');
 }else throw Error('Unknown region operation');
 let count=0;
 const result=events.map(e=>{
  if(!ids.has(e.id))return e;
  const n=operation==='transpose'?{...e,note:e.note+amount}:{...e,velocity:clamp(e.velocity+amount,1,127)};
  if(n.note!==e.note||n.velocity!==e.velocity)count++;
  return n;
 });
 if(operation==='transpose'){
  const groups=new Map();
  for(const e of result.filter(e=>e.channel===channel)){if(!groups.has(e.note))groups.set(e.note,[]);groups.get(e.note).push(e)}
  for(const group of groups.values()){
   group.sort((a,b)=>a.tick-b.tick||a.id-b.id);let unchanged=-1,moved=-1;
   for(const e of group){const fresh=ids.has(e.id);if((fresh?unchanged:moved)>e.tick)throw Error('Transpose would overlap the same pitch on this channel');if(fresh)moved=Math.max(moved,e.tick+e.length);else unchanged=Math.max(unchanged,e.tick+e.length)}
  }
 }
 return {events:result,count};
}

// Session-only physical note capture against the exact sequence tick clock.
// No song mutation until the player explicitly applies a completed take.
export class PunchCapture{
 constructor(channel,start,end,program){regionNotes([],channel,start,end);if(!isInt(program,0,127))throw Error('Invalid program');Object.assign(this,{channel,start,end,program,held:new Map(),notes:[],overflow:false})}
 press(id,n,velocity,tick){if(this.overflow||this.held.has(id)||!isInt(n,0,127)||!finite(velocity)||velocity<=0||!finite(tick)||tick<this.start||tick>=this.end)return false;if(this.notes.length+this.held.size>=2000){this.overflow=true;return false}
  // Duplicate physical owners of the same pitch are not separate SMF keys.
  if([...this.held.values()].some(x=>x.note===n))return false;
  const at=Math.max(this.start,Math.min(this.end-1,Math.round(tick)));this.held.set(id,{offset:at-this.start,note:n,velocity:clamp(Math.round(velocity*127),1,127),program:this.program});return true
 }
 release(id,tick,cancel=false){const h=this.held.get(id);if(!h)return false;this.held.delete(id);if(cancel||!finite(tick))return false;const at=this.start+h.offset,end=clamp(Math.round(tick),at+1,this.end);this.notes.push({...h,length:end-at});return true}
 finish(){for(const id of [...this.held.keys()])this.release(id,this.end);if(this.overflow)throw Error('Punch take exceeded 2,000 notes; nothing replaced');return {channel:this.channel,start:this.start,end:this.end,notes:[...this.notes].sort((a,b)=>a.offset-b.offset||a.note-b.note)}}
}
export function applyPunchTake(events,take,mode,nextId){
 if(!['overdub','replace'].includes(mode)||!take?.notes?.length)throw Error('Record a nonempty punch take first');
 const old=regionNotes(events,take.channel,take.start,take.end),ids=new Set(old.map(e=>e.id));
 if(take.notes.some(n=>!isInt(n.offset,0,take.end-take.start-1)||!isInt(n.length,1,take.end-take.start-n.offset)))throw Error('Punch note exceeds selected region');
 const kept=mode==='replace'?events.filter(e=>!ids.has(e.id)):events;
 return {...pasteRegion(kept,take.channel,{channel:take.channel,notes:take.notes},take.start,nextId),removed:mode==='replace'?old.length:0};
}
