// Read-only visual notation for one MIDI rhythm voice. Source events are
// never retimed, respelled in MIDI, or reconstructed. All units are PPQ480.
export const STAFF_GRID=120,STAFF_TOLERANCE=30,STAFF_MAX_NOTES=96;
export const STAFF_CLEFS=['auto','treble','bass'];
export const staffClef=v=>STAFF_CLEFS.includes(v)?v:'auto';
export const staffZoom=v=>[80,100,125].includes(v)?v:100;
const SPELL=[['C',0,0],['C',0,1],['D',1,0],['D',1,1],['E',2,0],['F',3,0],['F',3,1],['G',4,0],['G',4,1],['A',5,0],['A',5,1],['B',6,0]];
const REF={treble:4*7+2,bass:2*7+4}; // bottom lines E4 and G2
export function staffPitch(note,clef='treble'){
 if(!Number.isInteger(note)||note<0||note>127||!Object.hasOwn(REF,clef))throw Error('Invalid staff pitch');
 const octave=Math.floor(note/12)-1,[letter,step,sharp]=SPELL[note%12],diatonic=octave*7+step,position=diatonic-REF[clef],ledgers=[];
 for(let p=-2;p>=position;p-=2)ledgers.push(p);for(let p=10;p<=position;p+=2)ledgers.push(p);
 return {note,letter,octave,sharp:!!sharp,diatonic,position,ledgers,label:letter+(sharp?'♯':'')+octave}
}
export function chooseStaffClef(notes,requested='auto'){
 if(staffClef(requested)!=='auto')return requested;
 const cost=clef=>notes.reduce((s,n)=>{const p=staffPitch(n.note,clef).position;return s+Math.max(0,-p,p-8)**2},0);
 const a=cost('treble'),b=cost('bass');return b<a?'bass':'treble'
}
// 16th grid. Dotted 16ths/32nds/tuplets are deliberately not approximated
// as other rhythms. Exact compound values are split into tied noteheads.
export const RHYTHM_VALUES=[
 {ticks:2880,kind:'whole',dot:true,flags:0},{ticks:1920,kind:'whole',dot:false,flags:0},
 {ticks:1440,kind:'half',dot:true,flags:0},{ticks:960,kind:'half',dot:false,flags:0},
 {ticks:720,kind:'quarter',dot:true,flags:0},{ticks:480,kind:'quarter',dot:false,flags:0},
 {ticks:360,kind:'eighth',dot:true,flags:1},{ticks:240,kind:'eighth',dot:false,flags:1},
 {ticks:120,kind:'sixteenth',dot:false,flags:2}
];
export function rhythmParts(length){
 if(!Number.isInteger(length)||length<=0||length%STAFF_GRID)return null;
 const out=[];let remain=length;while(remain){const v=RHYTHM_VALUES.find(r=>r.ticks<=remain);if(!v)return null;out.push({...v});remain-=v.ticks}return out
}
const quantize=(t,start)=>start+Math.round((t-start)/STAFF_GRID)*STAFF_GRID;
const meterOK=bar=>[1,2,4,8,16].includes(bar.signature.denominator)&&bar.signature.numerator<=12&&Number.isInteger(bar.start)&&Number.isInteger(bar.end)&&bar.end>bar.start&&(bar.end-bar.start)%STAFF_GRID===0&&bar.end-bar.start<=5760;
const fail=(bar,reason)=>({bar,reason,groups:[],rests:[],adjusted:0});
function restsInGap(start,end,bar){
 const rests=[];let at=start;
 while(at<end){const beat=bar.start+(Math.floor((at-bar.start)/bar.beatTicks)+1)*bar.beatTicks,boundary=Math.min(end,beat),values=rhythmParts(boundary-at);if(!values)return null;for(const r of values){rests.push({tick:at,...r});at+=r.ticks}}
 return rests
}
export function buildStaffMeasure(bar,notes,clef,{drums=false,hidden=false}={}){
 if(drums)return fail(bar,'Percussion channel uses drum IDs, not pitched notation.');
 if(hidden)return fail(bar,'This score window is too dense for the staff preview.');
 if(!meterOK(bar))return fail(bar,'This meter or partial measure is outside the supported 16th-note grid.');
 const overlap=notes.filter(n=>n.tick<bar.end&&n.tick+n.length>bar.start);if(overlap.length>STAFF_MAX_NOTES)return fail(bar,'This measure is too dense for a single staff rhythm voice.');
 const intervals=[],accidentals=new Map();let adjusted=0;
 for(const source of overlap){
  const rawStart=Math.max(bar.start,source.tick),rawEnd=Math.min(bar.end,source.tick+source.length),start=quantize(rawStart,bar.start),end=quantize(rawEnd,bar.start);
  if(start<bar.start||end>bar.end||end<=start||Math.abs(start-rawStart)>STAFF_TOLERANCE||Math.abs(end-rawEnd)>STAFF_TOLERANCE)return fail(bar,'Off-grid rhythm or possible tuplet: exact timing remains in Piano roll.');
  const pitch=staffPitch(source.note,clef);if(pitch.position< -12||pitch.position>20)return fail(bar,'Pitch exceeds the readable ledger range. Try another clef or Piano roll.');
  if(start!==rawStart||end!==rawEnd)adjusted++;
  intervals.push({source,pitch,start,end,tieIn:source.tick<bar.start,tieOut:source.tick+source.length>bar.end})
 }
 intervals.sort((a,b)=>a.start-b.start||a.end-b.end||a.pitch.position-b.pitch.position);
 const chords=[];
 for(const n of intervals){const last=chords.at(-1);if(last&&n.start<last.end){
   if(n.start!==last.start||n.end!==last.end)return fail(bar,'Overlapping independent rhythms need separate staff voices; use exact Piano roll.');
   if(last.notes.some(x=>x.pitch.diatonic===n.pitch.diatonic))return fail(bar,'Unison or same-letter chromatic chord tones are ambiguous in this staff preview.');
   if(last.notes.length>=6)return fail(bar,'This chord exceeds the six-head staff preview limit.');
   if(Math.max(...last.notes.map(x=>x.pitch.position),n.pitch.position)-Math.min(...last.notes.map(x=>x.pitch.position),n.pitch.position)>18)return fail(bar,'This chord spans too many ledger positions for a clear single stem.');
   last.notes.push(n)
  }else chords.push({start:n.start,end:n.end,notes:[n]})
 }
 const groups=[],rests=[];let cursor=bar.start;
 if(!chords.length){rests.push({tick:bar.start,ticks:bar.end-bar.start,kind:'whole',dot:false,flags:0,measure:true});return {bar,groups,rests,adjusted}}
 for(const chord of chords){
  if(chord.start>cursor){const gap=restsInGap(cursor,chord.start,bar);if(!gap)return fail(bar,'Unsupported rest subdivision.');rests.push(...gap)}
  const values=rhythmParts(chord.end-chord.start);if(!values)return fail(bar,'Unsupported rhythm value.');
  let at=chord.start;
  for(let i=0;i<values.length;i++){const value=values[i],heads=chord.notes.map(n=>{
    const prior=accidentals.get(n.pitch.diatonic)||false,show=i===0&&prior!==n.pitch.sharp? (n.pitch.sharp?'♯':'♮'):'';
    if(i===0)accidentals.set(n.pitch.diatonic,n.pitch.sharp);
    return {source:n.source,pitch:n.pitch,accidental:show,tieIn:i>0||n.tieIn,tieOut:i<values.length-1||n.tieOut}
   });groups.push({tick:at,...value,heads});at+=value.ticks}
  cursor=chord.end
 }
 if(cursor<bar.end){const gap=restsInGap(cursor,bar.end,bar);if(!gap)return fail(bar,'Unsupported rest subdivision.');rests.push(...gap)}
 return {bar,groups,rests,adjusted}
}
