import {HELD_ARP_MODES,isHeldArpMode} from './held-arpeggiator.js?v=68';
// Generic player-input effects. All patterns are bounded and derived at the
// physical press; no song melodies, proprietary pattern data, or audio fetch.
export const HARMONY_MODES=[['legacy','Classic minor third (+3)'],['third','Quality-aware diatonic third'],['duet','Next chord tone duet'],['block','Three-note chord voicing'],['closeLower','Close lower harmony (melody on top)'],['openLower','Open lower harmony (melody on top)'],['octave','Octave doubling'],['echo','Tempo echo']];
export const ARP_MODES=[['legacy','Classic three-note burst'],['up','Chord tones up'],['down','Chord tones down'],['upDown','Chord tones up-down'],...HELD_ARP_MODES];
export const FX_DIVISIONS=[['quarter','1/4 note'],['eighth','1/8 note'],['triplet','1/8 triplet'],['sixteenth','1/16 note']];
const divides={quarter:1,eighth:.5,triplet:1/3,sixteenth:.25},clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),num=(x,a,b,d)=>Number.isFinite(x)?clamp(x,a,b):d,integer=(x,a,b,d)=>Number.isInteger(x)&&x>=a&&x<=b?x:d;
export const defaultKeyboardFX=()=>({harmonyMode:'legacy',arpMode:'legacy',arpDivision:'sixteenth',arpGate:.65,arpCycles:1,echoDivision:'eighth',echoRepeats:3,echoDecay:.55,echoGate:.75});
export function normalizeKeyboardFX(raw){const x=raw&&typeof raw==='object'?raw:{},d=defaultKeyboardFX(),option=(list,v,f)=>list.some(([id])=>id===v)?v:f;
 return {harmonyMode:option(HARMONY_MODES,x.harmonyMode,d.harmonyMode),arpMode:option(ARP_MODES,x.arpMode,d.arpMode),arpDivision:option(FX_DIVISIONS,x.arpDivision,d.arpDivision),arpGate:num(x.arpGate,.15,1,d.arpGate),arpCycles:integer(x.arpCycles,1,4,d.arpCycles),echoDivision:option(FX_DIVISIONS,x.echoDivision,d.echoDivision),echoRepeats:integer(x.echoRepeats,1,4,d.echoRepeats),echoDecay:num(x.echoDecay,.2,.85,d.echoDecay),echoGate:num(x.echoGate,.15,1,d.echoGate)}
}
const pc=n=>((n%12)+12)%12;
function above(base,root,intervals,count){const tones=new Set(intervals.map(x=>pc(root+x))),out=[];for(let n=base+1;n<=127&&out.length<count;n++)if(tones.has(pc(n)))out.push(n);return out}
export function chordPool(base,chord,transpose=0,count=3){return [base,...above(base,(chord?.root||0)+transpose,chord?.intervals||[0,4,7],Math.max(0,count-1))]}
// Keep the already-transposed melody on top. Choose two nearest distinct
// chord-tone pitch classes strictly below it; exclude its pitch class to
// avoid octave unison. Near the MIDI floor fewer lower voices are valid.
// Open lowers the bottom support note by one octave when it fits.
function lowerHarmony(base,chord,transpose,open){
 const tones=new Set((chord?.intervals||[0,4,7]).map(x=>pc((chord?.root||0)+transpose+x))),used=new Set([pc(base)]),lower=[];
 for(let n=base-1;n>=Math.max(0,base-12)&&lower.length<2;n--){const noteClass=pc(n);if(tones.has(noteClass)&&!used.has(noteClass)){used.add(noteClass);lower.push(n)}}
 if(open&&lower.length===2&&lower[1]>=12)lower[1]-=12;
 return [base,...lower]
}
export function harmonyPitches(base,chord,transpose,mode){
 switch(mode){
 case 'legacy':return [base,clamp(base+3,0,127)];
 case 'third':{const intervals=chord?.intervals||[0,4,7],minor=intervals.includes(3)&&!intervals.includes(4),v=above(base,(chord?.root||0)+transpose,minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],2);return v.length===2?[base,v[1]]:[base]}
 case 'duet':return chordPool(base,chord,transpose,2);
 case 'block':return chordPool(base,chord,transpose,3);
 case 'closeLower':return lowerHarmony(base,chord,transpose,false);
 case 'openLower':return lowerHarmony(base,chord,transpose,true);
 case 'octave':return [base,base<=115?base+12:base-12];
 default:return [base]
 }
}
export const arpStepSeconds=(id,bpm)=>60/clamp(Number.isFinite(bpm)?bpm:120,20,300)*divides[id];
export function arpPattern(base,chord,transpose,velocity,bpm,raw,harmony=[]){
 const p=normalizeKeyboardFX(raw);if(isHeldArpMode(p.arpMode))return [];if(p.arpMode==='legacy')return (harmony.length?harmony:[base]).flatMap(n=>[0,4,7].map((d,j)=>({note:clamp(n+d,0,127),offset:j*.14,duration:.22,velocity}))).sort((a,b)=>a.offset-b.offset);
 let notes=chordPool(base,chord,transpose);if(p.arpMode==='down')notes.reverse();else if(p.arpMode==='upDown'&&notes.length>2)notes=[...notes,...notes.slice(1,-1).reverse()];
 const dt=arpStepSeconds(p.arpDivision,bpm);return Array.from({length:notes.length*p.arpCycles},(_,i)=>({note:notes[i%notes.length],offset:i*dt,duration:dt*p.arpGate,velocity}))
}
export function echoPattern(base,velocity,bpm,raw){const p=normalizeKeyboardFX(raw),dt=arpStepSeconds(p.echoDivision,bpm);return Array.from({length:p.echoRepeats},(_,i)=>({note:base,offset:(i+1)*dt,duration:dt*p.echoGate,velocity:velocity*p.echoDecay**(i+1)}))}
