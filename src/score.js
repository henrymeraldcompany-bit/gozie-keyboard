// Timed score aid for user-provided MIDI. Not traditional engraved notation.
export const SCORE_PPQ=480, SCORE_MAX_TICK=SCORE_PPQ*4*2048;
export const MAX_CUES=4096,MAX_CUE_TEXT=2000;
export const CUE_TYPES=['text','lyric','marker','cue'];
export const MIDI_CUE_TYPES={1:'text',5:'lyric',6:'marker',7:'cue'};
export const MIDI_CUE_META={text:1,lyric:5,marker:6,cue:7};
export const METER_DENOMINATORS=[1,2,4,8,16,32,64,128];
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
export const defaultMeters=()=>[{tick:0,numerator:4,denominator:4,clocks:24,thirtyseconds:8}];
export function normalizeMeters(raw=defaultMeters()){
 if(!Array.isArray(raw)||raw.length>2048)throw Error('Invalid MIDI time signatures');
 const points=new Map(defaultMeters().map(m=>[m.tick,m]));
 for(const m of raw){
  if(!m||!int(m.tick,0,SCORE_MAX_TICK)||!int(m.numerator,1,255)||!METER_DENOMINATORS.includes(m.denominator))throw Error('Invalid MIDI time signature');
  const clocks=m.clocks??24,thirtyseconds=m.thirtyseconds??8;if(!int(clocks,0,255)||!int(thirtyseconds,0,255))throw Error('Invalid MIDI time signature clocks');
  points.set(m.tick,{tick:m.tick,numerator:m.numerator,denominator:m.denominator,clocks,thirtyseconds});
 }
 return [...points.values()].sort((a,b)=>a.tick-b.tick);
}
// UTF-8 is used on export. Some older MIDI files contain single-byte text;
// decode such files as Windows-1252 rather than silently replacing accents.
export function decodeCueText(bytes){
 if(bytes.length>MAX_CUE_TEXT*4)throw Error('MIDI text/cue is too long');
 let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{text=new TextDecoder('windows-1252').decode(bytes)}
 return cleanCueText(text);
}
export function cleanCueText(text){
 if(typeof text!=='string'||text.length>MAX_CUE_TEXT)throw Error('Invalid MIDI text length');
 return text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,'');
}
export function normalizeCues(raw=[]){
 if(!Array.isArray(raw)||raw.length>MAX_CUES)throw Error('Invalid MIDI text/cue list');
 return raw.map(c=>{
  if(!c||!int(c.tick,0,SCORE_MAX_TICK)||!CUE_TYPES.includes(c.type)||!(c.channel==null||int(c.channel,0,15)))throw Error('Invalid MIDI text/cue event');
  return {tick:c.tick,type:c.type,text:cleanCueText(c.text),channel:c.channel??null};
 }).map((c,i)=>({c,i})).sort((a,b)=>a.c.tick-b.c.tick||a.i-b.i).map(x=>x.c);
}
export function scoreChannel(value){return int(value,0,15)?value:0}
export function meterBar(meters,tick,ppq=SCORE_PPQ){
 const t=bound(Number.isFinite(tick)?Math.floor(tick):0,0,SCORE_MAX_TICK),points=meters?.length?meters:defaultMeters();
 let barBase=0;
 for(let i=0;i<points.length;i++){
  const m=points[i],next=points[i+1]?.tick??Infinity,beat=ppq*4/m.denominator,length=beat*m.numerator;
  if(t<next||i===points.length-1){
   const offset=Math.floor((t-m.tick)/length),start=m.tick+offset*length,end=Math.min(start+length,next),position=t-start;
   return {number:barBase+offset+1,start,end,beatTicks:beat,beat:Math.floor(position/beat)+1,position,signature:m};
  }
  barBase+=Math.ceil((next-m.tick)/length);
 }
}
export function restSpans(notes,start,end){
 const sorted=notes.map(n=>({start:Math.max(start,n.tick),end:Math.min(end,n.tick+n.length)})).filter(x=>x.end>x.start).sort((a,b)=>a.start-b.start);
 const gaps=[];let cursor=start;
 for(const x of sorted){if(x.start>cursor)gaps.push({start:cursor,end:x.start});cursor=Math.max(cursor,x.end)}
 if(cursor<end)gaps.push({start:cursor,end});return gaps;
}
export function scoreWindow(song,channel,tick,barsPerPage=2){
 const meters=song.meters?.length?song.meters:defaultMeters(),c=scoreChannel(channel),first=meterBar(meters,Math.min(SCORE_MAX_TICK-1,tick));
 const bars=[first];for(let i=1;i<barsPerPage;i++){const end=bars.at(-1).end;if(end>=SCORE_MAX_TICK)break;bars.push(meterBar(meters,end))}
 const start=first.start,end=Math.min(SCORE_MAX_TICK,bars.at(-1).end),safeEnd=Math.max(start+1,end);
 const notes=song.events.filter(e=>e.channel===c&&e.tick<safeEnd&&e.tick+e.length>start).sort((a,b)=>a.tick-b.tick||b.note-a.note);
 const visible=notes.slice(0,600),pitches=[...new Set(visible.map(e=>e.note))].sort((a,b)=>b-a);
 return {channel:c,start,end:safeEnd,bars,notes:visible,pitches,rests:restSpans(notes,start,safeEnd),hidden:notes.length-visible.length};
}
export function activeScoreCues(cues,channel,tick){
 const result={lyric:'',cue:''},lyrics=[],text=[];let lyricTick=null,textTick=null;
 for(let i=(cues||[]).length-1;i>=0;i--){
  const c=cues[i];if(c.tick>tick||(c.channel!=null&&c.channel!==channel))continue;
  if(lyricTick!==null&&textTick!==null&&c.tick<Math.min(lyricTick,textTick))break;
  if(c.type==='lyric'){if(lyricTick===null)lyricTick=c.tick;if(c.tick===lyricTick)lyrics.unshift(c.text)}
  else{if(textTick===null)textTick=c.tick;if(c.tick===textTick)text.unshift(c.text)}
 }
 result.lyric=lyrics.join(' / ');result.cue=text.join(' / ');return result;
}

// Markers are navigation points independent of the most recent lyric/text.
// Same-tick markers are one destination, with all labels kept in source order.
export function songMarkers(cues,channel){
 const groups=new Map();
 for(const c of cues||[])if(c.type==='marker'&&(c.channel==null||c.channel===channel)){const prior=groups.get(c.tick)||[];prior.push(c.text);groups.set(c.tick,prior)}
 return [...groups].sort((a,b)=>a[0]-b[0]).map(([tick,texts])=>({tick,text:texts.join(' / ')}));
}
export function markerPosition(markers,tick){
 let current=null,previous=null,next=null;
 for(const m of markers){if(m.tick<=tick)current=m;if(m.tick<tick-.01)previous=m;if(m.tick>tick+.01){next=m;break}}
 return {current,previous,next};
}
export function markerSection(markers,start,endTick){
 const i=markers.findIndex(m=>m.tick===start);
 if(i<0)return null;const end=Math.min(endTick,markers[i+1]?.tick??endTick);
 return end>start?{start,end}:null;
}
