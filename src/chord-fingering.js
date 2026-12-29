// Physically held notes only, not sustain tails. Note-off never chooses a new
// chord. Advanced modes settle complete voicings before committing.
import {detectChord} from './music.js?v=65';
const validNotes=notes=>[...new Set(notes)].sort((a,b)=>a-b);
const signature=notes=>validNotes(notes).join(',');
export const FULL_GESTURE_MS=110;
export const CHORD_SETTLE_MS={fingered:30,strict:55,single:45,onbass:55,full:65};
export const chordEligible=(note,{acmp,splitEnabled,split,fingering})=>!!acmp&&(fingering==='full'||!!splitEnabled&&note<split);
export class ChordGesture {
 constructor({onChord=()=>{},now=()=>performance.now(),setTimer=(fn,ms)=>setTimeout(fn,ms),clearTimer=id=>clearTimeout(id)}={}){
  Object.assign(this,{onChord,now,setTimer,clearTimer});this.history=[];this.pending=null;this.timer=null;
 }
 cancel(){if(this.timer!==null)this.clearTimer(this.timer);this.timer=null;this.pending=null}
 reset(){this.cancel();this.history=[]}
 press(note,notes,mode,previous=null){
  const held=validNotes(notes),now=this.now();this.cancel();
  this.history=this.history.filter(x=>now-x.at<=FULL_GESTURE_MS&&held.includes(x.note)&&x.note!==note);this.history.push({note,at:now});
  if(mode==='full'&&new Set(this.history.map(x=>x.note%12)).size<3)return null;
  const chord=detectChord(mode==='fingered'?notes:held,mode,previous);if(!chord)return null;
  const candidate={chord,mode,signature:signature(held)};this.pending=candidate;
  this.timer=this.setTimer(()=>{if(this.pending!==candidate)return;this.timer=null;this.pending=null;this.history=[];this.onChord(chord)},CHORD_SETTLE_MS[mode]??55);
  return chord
 }
 release(notes,{commitTap=true}={}){
  const held=validNotes(notes);this.history=this.history.filter(x=>held.includes(x.note));
  if(this.pending&&signature(held)!==this.pending.signature){
   const candidate=this.pending;this.cancel();
   // A quick tap is a valid easy/single gesture. Commit the already detected
   // chord, never reinterpret the remaining notes at release.
   if(commitTap&&(candidate.mode==='fingered'||candidate.mode==='single')){this.history=[];this.onChord(candidate.chord)}
  }
 }
}
