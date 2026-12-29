import test from 'node:test';
import assert from 'node:assert/strict';
import {newSong,parseMIDI,writeMIDI,tickToSeconds,secondsToTick,tempoTimeline,quantize,sanitizeSong,fromQuickRecording,PPQ,MAX_NOTES,MAX_TICK,regionNotes,copyRegion,pasteRegion,editRegion} from '../src/sequencer.js';
import {exportMIDI} from '../src/music.js';
const notes=()=>{const s=newSong('Test');s.events=[{id:1,tick:0,length:480,note:60,velocity:100,channel:0,program:0},{id:2,tick:480,length:480,note:67,velocity:75,channel:15,program:48},{id:3,tick:0,length:120,note:36,velocity:90,channel:9,program:0}];s.tempos=[{tick:0,us:500000},{tick:480,us:1000000}];return s};
test('SMF format 1 roundtrip retains 16th channel, percussion, note lengths, velocities and tempo changes',()=>{const a=notes(),b=parseMIDI(writeMIDI(a),'Original fixture.mid');assert.equal(b.name,'Original fixture');assert.equal(b.tracks.length,16);assert.deepEqual(b.tempos,a.tempos);const n=b.events.find(e=>e.channel===15);assert.equal(n.tick,480);assert.equal(n.length,480);assert.equal(n.program,48);assert.equal(n.velocity,75);assert.equal(b.events.find(e=>e.channel===9).note,36)});
test('format 0 quick recording opens with exact note timing and MIDI channel',()=>{const data=exportMIDI([{start:0,duration:.5,note:61,velocity:.75,channel:0},{start:.75,duration:.25,note:40,velocity:.8,channel:9}],120),s=parseMIDI(data);assert.equal(s.events.length,2);assert.equal(s.events[0].length,480);assert.equal(s.events[1].tick,720);assert.equal(s.events[1].channel,9)});
test('tempo timeline converts both directions across tempo change',()=>{const t=tempoTimeline(notes().tempos);assert.equal(tickToSeconds(480,t),.5);assert.equal(tickToSeconds(960,t),1.5);assert.equal(secondsToTick(1.5,t),960);assert.equal(secondsToTick(.625,t),540)});
test('quantize affects selected channel only',()=>{const s=notes();s.events[0].tick=119;s.events[1].tick=491;const q=quantize(s,0,120);assert.equal(q.events[0].tick,120);assert.equal(q.events[1].tick,491);assert.equal(s.events[0].tick,119)});
test('reject truncated and invalid file data, dubious project, excessive notes',()=>{const a=writeMIDI(notes());assert.throws(()=>parseMIDI(a.slice(0,30)));assert.throws(()=>parseMIDI(new Uint8Array(14)));assert.throws(()=>sanitizeSong({...notes(),tracks:[]}));assert.throws(()=>sanitizeSong({...notes(),events:[{tick:0,length:-1,note:60,velocity:90,channel:0}]}))});
test('MIDI running status decoded, note on zero releases note',()=>{const data=[0,144,60,80,0,64,90,131,96,60,0,0,64,0,0,255,47,0];const a=new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,0,0,0,data.length,...data]);const s=parseMIDI(a);assert.deepEqual(s.events.map(e=>[e.note,e.length]),[[60,480],[64,480]])});
test('quick recording can be edited in sequencer and saved without mutating original',()=>{const a={name:'Original',tempo:100,events:[{start:.6,duration:.3,note:60,velocity:.8,channel:2}]};const s=fromQuickRecording(a);assert.equal(s.events[0].tick,480);assert.equal(s.events[0].length,240);assert.equal(s.events[0].channel,2);s.events[0].note=62;assert.equal(a.events[0].note,60)});

test('region boundaries use onsets, keep durations, copy by relative time and paste with new identities',()=>{
 const a=notes();a.events.push({id:4,tick:480,length:600,note:64,velocity:99,channel:0,program:12},{id:5,tick:720,length:120,note:65,velocity:2,channel:0,program:0});
 assert.deepEqual(regionNotes(a.events,0,1,720).map(e=>e.id),[4]);const clip=copyRegion(a.events,0,1,720);assert.deepEqual(clip.notes,[{offset:479,length:600,note:64,velocity:99,program:12}]);
 const b=pasteRegion(a.events,15,clip,1000,6);assert.equal(b.nextId,7);assert.deepEqual(b.events.at(-1),{id:6,tick:1479,length:600,note:64,velocity:99,program:12,channel:15});assert.equal(a.events.length,5);assert.deepEqual(b.events.slice(0,5),a.events);
 const midi=parseMIDI(writeMIDI({...a,events:b.events}));assert(midi.events.some(e=>e.channel===15&&e.tick===1479&&e.length===600&&e.note===64&&e.program===12&&e.velocity===99));
});
test('region transform, erase and invalid operations are atomic and isolated to the chosen channel',()=>{
 const a=notes();a.events.push({id:4,tick:480,length:600,note:115,velocity:126,channel:0,program:12});
 const original=structuredClone(a);assert.throws(()=>editRegion(a.events,0,0,720,'transpose',13),/pitch range/);assert.deepEqual(a,original);
 const b=editRegion(a.events,0,0,720,'transpose',-12);assert.deepEqual(b.events.map(e=>e.note),[48,67,36,103]);assert.equal(b.count,2);
 const c=editRegion(b.events,0,0,480,'velocity',-126);assert.equal(c.events[0].velocity,1);assert.equal(c.events[3].velocity,126);assert.equal(c.count,1);
 const d=editRegion(c.events,0,480,720,'velocity',20);assert.equal(d.events[3].velocity,127);
 assert.deepEqual(editRegion(d.events,0,480,720,'erase').events.map(e=>e.id),[1,2,3]);assert.deepEqual(a,original);
 assert.throws(()=>editRegion(a.events,9,0,720,'transpose',1),/percussion/);assert.throws(()=>regionNotes(a.events,0,1,1),/range/);
 assert.throws(()=>copyRegion(a.events,2,0,720),/No note/);assert.throws(()=>editRegion(a.events,0,0,480,'velocity',1.2),/integer/);
});
test('region paste rejects invalid bounds, limits, unsafe overlap and drum conversion without mutating anything',()=>{
 const a=notes(),original=structuredClone(a),clip=copyRegion(a.events,0,0,480);
 assert.throws(()=>pasteRegion(a.events,0,clip,479,4),/overlap/);assert.equal(pasteRegion(a.events,0,clip,480,4).count,1);
 assert.throws(()=>pasteRegion(a.events,9,clip,2000,4),/drums/);assert.throws(()=>pasteRegion(a.events,0,clip,MAX_TICK-479,4),/beyond/);
 assert.throws(()=>pasteRegion(Array.from({length:MAX_NOTES},(_,i)=>({...a.events[0],id:i+1})),0,clip,480,MAX_NOTES+1),/note limit/);
 assert.throws(()=>pasteRegion(a.events,0,clip,480,2),/identity/);
 const expanded=[...a.events,{...a.events[0],id:4,tick:120,note:61}];assert.throws(()=>editRegion(expanded,0,0,120,'transpose',1),/overlap/);assert.deepEqual(a,original);
});

import {PunchCapture,applyPunchTake} from '../src/sequencer.js';
test('punch capture ignores preroll and duplicate notes, clips held tails, preserves exact channel and velocity',()=>{
 const c=new PunchCapture(2,480,1440,6);assert(!c.press('pre',60,.5,479));assert(c.press('a',60,100/127,600));assert(!c.press('dupe',60,.9,610));assert(c.press('b',64,.8,720));assert(c.release('a',840));assert(!c.press('late',67,.8,1440));assert(c.press('cancel',65,.8,800));assert(!c.release('cancel',850,true));
 assert.deepEqual(c.finish(),{channel:2,start:480,end:1440,notes:[{offset:120,length:240,note:60,velocity:100,program:6},{offset:240,length:720,note:64,velocity:102,program:6}]});
});
test('punch replacement is atomic, preserves outside onset and crossing tail, rejects collisions/empty take',()=>{
 const old=[{id:1,tick:240,length:360,note:50,channel:0,program:0,velocity:80},{id:2,tick:600,length:120,note:62,channel:0,program:0,velocity:80},{id:3,tick:800,length:120,note:67,channel:1,program:0,velocity:80},{id:4,tick:1500,length:120,note:60,channel:0,program:0,velocity:80}];
 const c=new PunchCapture(0,480,1440,0);c.press('x',60,.8,720);const take=c.finish(),r=applyPunchTake(old,take,'replace',5);assert.equal(r.removed,1);assert.deepEqual(r.events.slice(0,3),[old[0],old[2],old[3]]);assert.deepEqual(r.events[3],{id:5,tick:720,length:720,note:60,channel:0,program:0,velocity:102});assert.equal(old.length,4);assert.equal(applyPunchTake(old,take,'overdub',5).events.length,5);
 assert.throws(()=>applyPunchTake(old,{...take,notes:[{...take.notes[0],note:50,offset:0,length:100}]},'replace',5),/overlap/);assert.throws(()=>applyPunchTake(old,{...take,notes:[]},'replace',5));assert.throws(()=>applyPunchTake(old,{...take,notes:[{...take.notes[0],length:1000}]},'replace',5));
});
