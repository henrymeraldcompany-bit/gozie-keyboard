import {makeChord,CHORD_TYPES} from './music.js?v=56';
export const MAX_LOOP_CHORDS=32, MAX_CHORD_STEPS=64;
export const stepOptions=[[0,'1 bar (style)'],[1,'¼ beat'],[2,'½ beat'],[4,'1 beat'],[8,'2 beats'],[12,'3 beats'],[16,'4 beats'],[24,'6 beats'],[32,'8 beats'],[48,'12 beats'],[64,'16 beats']];
export function normalizeLoopChord(c){
 if(!c||!Number.isInteger(c.root)||c.root<0||c.root>11||!Object.hasOwn(CHORD_TYPES,c.type))throw Error('Invalid chord');
 const bass=c.bass??c.root;if(!Number.isInteger(bass)||bass<0||bass>11)throw Error('Invalid bass');
 const out=makeChord(c.root,c.type,bass);
 if(c.steps!==undefined&&c.steps!==0){if(!Number.isInteger(c.steps)||c.steps<1||c.steps>MAX_CHORD_STEPS)throw Error('Invalid chord duration');out.steps=c.steps}
 if(c.variation!==undefined&&c.variation!==null){if(!Number.isInteger(c.variation)||c.variation<0||c.variation>3)throw Error('Invalid main variation');out.variation=c.variation}
 return out;
}
export const chordSteps=(c,beats=4)=>c.steps||beats*4;
export function loopPosition(loop,elapsed,beats=4){
 if(!loop.length)return null;const total=loop.reduce((sum,c)=>sum+chordSteps(c,beats),0);let relative=((Math.floor(elapsed)%total)+total)%total;
 for(let i=0;i<loop.length;i++){const len=chordSteps(loop[i],beats);if(relative<len)return {index:i,chord:loop[i],elapsed:relative,length:len,total};relative-=len}
 return null;
}
export function capturePoint(points,chord,step){
 const c=normalizeLoopChord(chord),at=Math.max(0,Math.floor(step)),last=points.at(-1);
 if(last&&last.chord.root===c.root&&last.chord.type===c.type&&last.chord.bass===c.bass&&last.chord.variation===c.variation)return points;
 if(last&&at<=last.step)return [...points.slice(0,-1),{step:last.step,chord:c}];
 if(points.length>=MAX_LOOP_CHORDS)return points;
 return [...points,{step:at,chord:c}];
}
export function finishCapture(points,end){
 const out=[];for(let i=0;i<points.length&&out.length<MAX_LOOP_CHORDS;i++){
  let steps=Math.max(1,Math.floor((points[i+1]?.step??end)-points[i].step));while(steps>0&&out.length<MAX_LOOP_CHORDS){const length=Math.min(MAX_CHORD_STEPS,steps);out.push({...points[i].chord,steps:length});steps-=length}
 }return out;
}
