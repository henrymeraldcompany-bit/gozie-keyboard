// Local note-onset lesson: exact source ticks, no generated notes or timer grading.
export function practiceSteps(song,channel,bounds=null){
 if(!Number.isInteger(channel)||channel<0||channel>15)return [];
 if(bounds&&(!Number.isInteger(bounds.start)||!Number.isInteger(bounds.end)||bounds.start<0||bounds.end<=bounds.start))return [];
 const groups=new Map();
 for(const e of song.events||[])if(e.channel===channel&&(!bounds||e.tick>=bounds.start&&e.tick<bounds.end)&&Number.isInteger(e.tick)&&Number.isInteger(e.note)&&e.note>=0&&e.note<=127){if(!groups.has(e.tick))groups.set(e.tick,new Set());groups.get(e.tick).add(e.note)}
 return [...groups].sort((a,b)=>a[0]-b[0]).map(([tick,notes])=>({tick,notes:[...notes].sort((a,b)=>a-b)}))
}
export function practicePlan(song,channel,bounds=null){const steps=practiceSteps(song,channel,bounds),outside=[...new Set(steps.flatMap(x=>x.notes).filter(n=>n<21||n>108))].sort((a,b)=>a-b);return {steps,outside,bounds:bounds?{start:bounds.start,end:bounds.end}:null}}
export class WaitPractice{
 constructor(steps){if(!steps.length)throw Error('Selected channel has no notes');this.steps=steps;this.index=0;this.held=new Map();this.fresh=new Set();this.errors=0}
 get complete(){return this.index>=this.steps.length}
 get target(){return this.steps[this.index]??null}
 snapshot(){
  const expected=this.target?.notes||[],pressed=[...new Set(this.held.values())].sort((a,b)=>a-b),fresh=[...new Set([...this.fresh].map(id=>this.held.get(id)).filter(n=>n!==undefined))].filter(n=>expected.includes(n));
  return {index:this.index,total:this.steps.length,tick:this.target?.tick??null,expected,pressed,matched:fresh,wrong:this.complete?[]:pressed.filter(n=>!expected.includes(n)),stale:[...new Set([...this.held].filter(([id,n])=>expected.includes(n)&&!this.fresh.has(id)).map(([,n])=>n))],errors:this.errors,complete:this.complete}
 }
 press(id,n){
  if(this.complete||this.held.has(id)||!Number.isInteger(n)||n<0||n>127)return false;
  this.held.set(id,n);
  if(this.target.notes.includes(n))this.fresh.add(id);else this.errors++;
  const s=this.snapshot();if(s.wrong.length||s.stale.length||!s.expected.every(p=>s.matched.includes(p)))return false;
  this.index++;this.fresh.clear();return true
 }
 release(id){this.held.delete(id);this.fresh.delete(id)}
 clearHeld(){this.held.clear();this.fresh.clear()}
}
// Fit one exact target into an explicitly chosen visible piano range. Pitches
// beyond a standard 88-key piano are accepted from MIDI but cannot be shown.
export function fitPracticeRange(expected,start,count){
 if(!expected.length)return null;
 const lo=Math.min(...expected),hi=Math.max(...expected);if(lo<21||hi>108)return null;
 const span=hi-lo+1,sizes=[24,36,61,76,88],next=sizes.find(n=>n>=Math.max(span,count));if(!next)return null;
 return {count:next,start:Math.max(21,Math.min(109-next,Math.max(hi-next+1,Math.min(start,lo))))}
}
