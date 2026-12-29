// Import only explicitly provided Standard MIDI note events. No URL access,
// accompaniment inference, missing note reconstruction, or bundled music.
import {parseMIDI} from './sequencer.js?v=59';
import {CHORD_TYPES,makeChord} from './music.js?v=59';
import {NOTE_TRACKS,NOTE_TRACK_BASE,MAX_TRACK_NOTES,normalizeStyleNote,styleNotePitch} from './style-notes.js?v=59';
import {MAX_STYLE_BARS} from './style-creator.js?v=59';
import {padPitch} from './pads.js?v=59';
export const MAX_PHRASE_FILE=3000000,MAX_SOURCE_GROUPS=256;
export const STYLE_IMPORT_MODES=[['fixed','Fixed MIDI pitches'],['degree','Chord degree · exact chord tones only'],['mixed','Chord degree + explicit fixed fallback']];
export const PAD_IMPORT_MODES=[['fixed','Fixed MIDI pitches'],['chord','Chord degree · exact chord tones only'],['drum','GM percussion notes']];
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
const mod=(v,n)=>((v%n)+n)%n;
export function readPhraseMIDI(bytes,name='Local MIDI'){
 const song=parseMIDI(bytes,name,{phrase:true}),groups=new Map();
 for(const e of song.events){const id=e.sourceTrack+':'+e.channel;if(!groups.has(id)){if(groups.size>=MAX_SOURCE_GROUPS)throw Error('MIDI has too many track/channel groups (256 max)');const track=song.sourceTracks.find(x=>x.id===e.sourceTrack);groups.set(id,{id,track:e.sourceTrack,channel:e.channel,name:track?.name||'Track '+(e.sourceTrack+1),events:[]})}groups.get(id).events.push({tick:e.sourceTick,length:e.sourceLength,note:e.note,velocity:e.velocity})}
 if(!groups.size)throw Error('No complete MIDI notes found');
 const result=[...groups.values()].sort((a,b)=>a.track-b.track||a.channel-b.channel);for(const g of result)g.events.sort((a,b)=>a.tick-b.tick||a.note-b.note||a.length-b.length);
 return {name:song.name,ppq:song.sourcePPQ,groups:result,orphanOff:song.orphanOff||0}
}
function sourceWindow(source,groupId,startBeat,span){
 if(!source||!int(source.ppq,1,32767)||!Array.isArray(source.groups)||!num(startBeat,0,8192)||!num(span,.25,MAX_STYLE_BARS*4))throw Error('Invalid phrase window');
 const group=source.groups.find(x=>x.id===groupId);if(!group)throw Error('Choose a source track/channel');
 const start=startBeat*source.ppq,end=(startBeat+span)*source.ppq,selected=group.events.filter(e=>e.tick>=start-1e-7&&e.tick<end-1e-7);
 return {group,selected,start,span,excluded:group.events.length-selected.length,crossStart:group.events.filter(e=>e.tick<start-1e-7&&e.tick+e.length>start+1e-7).length}
}
function chordTone(note,base,chord){
 const delta=note-base-chord.root,index=chord.intervals.findIndex(x=>mod(delta-x,12)===0);if(index<0)return null;
 const octave=(delta-chord.intervals[index])/12;return {index,octave}
}
function previewBase(source,window){return {sourceNotes:window.group.events.length,selected:window.selected.length,excluded:window.excluded,crossStart:window.crossStart,orphanOff:source.orphanOff||0,quantized:0,maxShift:0,nonChord:0,fixedFallback:0,durationQuantized:0,maxDurationShift:0,crossBar:0,tail:0,overlaps:0,errors:[],notes:[],canApply:false}}
function issue(out,e,beat,message){out.errors.push({note:e?.note??null,beat:Number.isFinite(beat)?beat:null,message})}
function sourceChord(root,quality){if(!int(root,0,11)||!Object.hasOwn(CHORD_TYPES,quality))throw Error('Choose a valid source root and chord quality');return makeChord(root,quality)}
function countOverlap(out,events){const ends=new Map();for(const e of [...events].sort((a,b)=>a.absStep-b.absStep)){const start=e.absStep/4,end=start+e.beats;if((ends.get(e.pitch)||-1)>start+1e-8)out.overlaps++;ends.set(e.pitch,Math.max(ends.get(e.pitch)||-1,end))}}
export function previewStylePhrase(source,{groupId,startBeat=0,bars=1,beats=4,track='bass',mode='fixed',root=0,quality='major'}={}){
 if(!int(bars,1,MAX_STYLE_BARS)||![3,4].includes(beats)||!NOTE_TRACKS.includes(track)||!STYLE_IMPORT_MODES.some(([id])=>id===mode))throw Error('Invalid style phrase target');
 const window=sourceWindow(source,groupId,startBeat,bars*beats),out=previewBase(source,window),chord=sourceChord(root,quality),steps=beats*4,seen=new Set(),byBar=Array.from({length:bars},()=>[]);
 if(window.group.channel===9){issue(out,null,null,'MIDI channel 10 is percussion; use a Drum pad for these notes');return {...out,byBar}}
 for(const e of window.selected){
  const at=(e.tick-window.start)/source.ppq,duration=e.length/source.ppq,absStep=Math.round(at*4),shift=Math.abs(absStep/4-at);
  if(shift>1e-8){out.quantized++;out.maxShift=Math.max(out.maxShift,shift)}
  if(absStep<0||absStep>=bars*steps){issue(out,e,at,'Onset rounds outside the selected bars');continue}
  if(!num(duration,.0625,16)){issue(out,e,at,'Duration outside style range (1/16–16 beats)');continue}
  let mapping={mode:'fixed',value:e.note,octave:0};
  if(mode!=='fixed'){
   const tone=chordTone(e.note,NOTE_TRACK_BASE[track],chord);
   if(!tone||!int(tone.octave,-3,3)||!int(tone.index,0,8)){out.nonChord++;if(mode==='degree'){issue(out,e,at,'Not an exactly representable source chord tone');continue}out.fixedFallback++}
   else mapping={mode:'degree',value:tone.index,octave:tone.octave}
  }
  const bar=Math.floor(absStep/steps),note=normalizeStyleNote({step:absStep%steps,...mapping,velocity:e.velocity,length:duration},steps),key=bar+':'+[note.step,note.mode,note.value,note.octave].join(':');
  if(styleNotePitch(track,note,chord)!==e.note){issue(out,e,at,'Pitch mapping would change the original source note');continue}
  if(seen.has(key)){issue(out,e,at,'Duplicate pitch at the same quantized step');continue}seen.add(key);
  if(byBar[bar].length>=MAX_TRACK_NOTES){issue(out,e,at,'More than 64 notes in this target track/bar');continue}
  byBar[bar].push(note);if(note.step/4+duration>beats+1e-8)out.crossBar++;if(absStep/4+duration>bars*beats+1e-8)out.tail++;
  out.notes.push({bar,absStep,sourceBeat:at,pitch:e.note,beats:duration,velocity:e.velocity,mapping:note})
 }
 countOverlap(out,out.notes);if(!out.notes.length&&!out.errors.length)issue(out,null,null,'No note onsets in the chosen window');out.canApply=out.notes.length>0&&!out.errors.length;return {...out,byBar}
}
export function previewPadPhrase(source,{groupId,startBeat=0,length=16,mode='fixed',root=0,quality='major'}={}){
 if(![4,8,12,16,24,32].includes(length)||!PAD_IMPORT_MODES.some(([id])=>id===mode))throw Error('Invalid pad phrase target');
 const window=sourceWindow(source,groupId,startBeat,length/4),out=previewBase(source,window),chord=sourceChord(root,quality),seen=new Set(),events=[];
 if(window.group.channel===9&&mode!=='drum'){issue(out,null,null,'MIDI channel 10 is percussion; select Drum pad mode');return {...out,events}}
 for(const e of window.selected){
  const at=(e.tick-window.start)/source.ppq,duration=e.length/source.ppq,step=Math.round(at*4),len=Math.round(duration*4),shift=Math.abs(step/4-at),durationShift=Math.abs(len/4-duration);
  if(shift>1e-8){out.quantized++;out.maxShift=Math.max(out.maxShift,shift)}
  if(durationShift>1e-8){out.durationQuantized++;out.maxDurationShift=Math.max(out.maxDurationShift,durationShift)}
  if(step<0||step>=length){issue(out,e,at,'Onset rounds outside the pad length');continue}
  if(!int(len,1,32)){issue(out,e,at,'Quantized length outside pad range (1–32 steps)');continue}
  let value=e.note;
  if(mode==='chord'){const tone=chordTone(e.note,60,chord);value=tone?tone.index+tone.octave*chord.intervals.length:NaN;if(!int(value,-12,15)||padPitch('chord',value,chord)!==e.note){out.nonChord++;issue(out,e,at,'Not an exactly representable source chord degree; use Fixed mode');continue}}
  if(mode==='drum'&&!int(value,35,81)){issue(out,e,at,'GM percussion pitch must be 35–81');continue}
  const key=step+':'+value;if(seen.has(key)){issue(out,e,at,'Duplicate pitch at the same quantized step');continue}seen.add(key);
  if(events.length>=128){issue(out,e,at,'More than 128 pad notes');continue}
  const event={step,value,velocity:e.velocity,length:len};events.push(event);if(step+len>length)out.tail++;out.notes.push({bar:0,absStep:step,sourceBeat:at,pitch:e.note,beats:len/4,velocity:e.velocity,mapping:event})
 }
 countOverlap(out,out.notes);if(!out.notes.length&&!out.errors.length)issue(out,null,null,'No note onsets in the chosen window');out.canApply=out.notes.length>0&&!out.errors.length;return {...out,events}
}
