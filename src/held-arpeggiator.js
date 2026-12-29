// Only physical player-owned notes. No chord completion, song melody, or
// automatic playback on settings restore. One pitch can have many owners.
export const HELD_ARP_MODES=[['heldUp','Held keys · up'],['heldDown','Held keys · down'],['heldUpDown','Held keys · up-down'],['heldPlayed','Held keys · played order']];
export const isHeldArpMode=mode=>HELD_ARP_MODES.some(([id])=>id===mode);
// Never replay a stale onset after a stalled main thread. Allow only small
// ordinary timer jitter relative to the subdivision; the next grid stays fixed.
export function lateHeldArpSteps(nextAt,now,stepSeconds){
 const tolerance=Math.min(.025,stepSeconds*.1);
 return Math.max(0,Math.ceil((now-nextAt-tolerance)/stepSeconds));
}
export class HeldArpPool{
 constructor(){this.owners=new Map();this.orders=new Map();this.serial=0;this.cursor={last:null,lastOrder:null,direction:1}}
 get size(){return this.owners.size}
 add(id,{note,velocity,externalToken=null}){if(this.owners.size>=256||this.owners.has(id)||!Number.isInteger(note)||note<0||note>127||!Number.isFinite(velocity)||velocity<=0)return false;
  if(!this.orders.has(note))this.orders.set(note,++this.serial);this.owners.set(id,{note,velocity:Math.min(1,velocity),externalToken});return true}
 remove(id){const owner=this.owners.get(id);if(!owner)return false;this.owners.delete(id);if(![...this.owners.values()].some(x=>x.note===owner.note))this.orders.delete(owner.note);return true}
 hasNote(note){return this.orders.has(note)}
 clear(){this.owners.clear();this.orders.clear();this.serial=0;this.cursor={last:null,lastOrder:null,direction:1}}
 snapshot(){return {...this.cursor}}
 restore(cursor){this.cursor={...cursor}}
 notes(){const pitches=new Map();for(const x of this.owners.values()){let p=pitches.get(x.note);if(!p){p={note:x.note,velocity:0,order:this.orders.get(x.note),tokens:new Set()};pitches.set(x.note,p)}p.velocity=Math.max(p.velocity,x.velocity);if(x.externalToken!==null)p.tokens.add(x.externalToken)}return [...pitches.values()]}
 next(mode){
  const pool=this.notes().sort((a,b)=>mode==='heldPlayed'?a.order-b.order:mode==='heldDown'?b.note-a.note:a.note-b.note);
  if(!pool.length)return null;const c=this.cursor,last=c.last,at=pool.findIndex(x=>x.note===last);let selected;
  if(last===null||pool.length===1)selected=pool[0];
  else if(mode==='heldUpDown'){
   let dir=c.direction===-1?-1:1;
   if(at>=0){if(at+dir<0||at+dir>=pool.length)dir=-dir;selected=pool[at+dir]}
   else{selected=dir===1?pool.find(x=>x.note>last):[...pool].reverse().find(x=>x.note<last);if(!selected){dir=-dir;selected=dir===1?pool[0]:pool.at(-1)}}
   c.direction=dir
  }else if(at>=0&&!(mode==='heldPlayed'&&pool[at].order!==c.lastOrder))selected=pool[(at+1)%pool.length];
  else if(mode==='heldPlayed')selected=pool.find(x=>x.order>c.lastOrder)||pool[0];
  else selected=pool.find(x=>mode==='heldDown'?x.note<last:x.note>last)||pool[0];
  c.last=selected.note;c.lastOrder=selected.order;return selected
 }
}
