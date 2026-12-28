import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VisibleWakeLock} from '../src/wake-lock.js';
function sentinel(){const s=new EventTarget();s.released=false;s.releases=0;s.release=async()=>{s.released=true;s.releases++;s.dispatchEvent(new Event('release'))};return s}
test('wake lock unsupported, rejection, explicit active and system release',async()=>{
 const no=new VisibleWakeLock({getAPI:()=>null});await no.enable();assert.match(no.status,/unavailable/);
 let denied=true,requests=0,current;const w=new VisibleWakeLock({getAPI:()=>({request:async type=>{assert.equal(type,'screen');requests++;if(denied)throw Error('denied');return current=sentinel()}}),isVisible:()=>true});
 await w.enable();assert.match(w.status,/denied/);assert(!w.active);denied=false;await w.enable();assert(w.active);await current.release();assert(!w.active);assert.match(w.status,/Released by browser/);assert.equal(requests,2);
});
test('hide or cancel releases, delayed request never resurrects or auto-reacquires',async()=>{
 let visible=true,resolve,requests=0;const w=new VisibleWakeLock({getAPI:()=>({request:()=>{requests++;return new Promise(r=>resolve=r)}}),isVisible:()=>visible});
 const pending=w.enable();visible=false;w.hidden();const late=sentinel();resolve(late);await pending;assert(late.released);assert(!w.active);visible=true;assert.equal(requests,1);
 const again=w.enable(),next=sentinel();resolve(next);await again;assert(w.active);w.release();assert(next.released);assert(!w.active);assert.equal(requests,2)
});
