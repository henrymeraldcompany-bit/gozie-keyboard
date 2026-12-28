import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceSteps,WaitPractice,fitPracticeRange} from '../src/wait-practice.js';
test('exact source onset groups retain pitch/chords/repeats without modifying or inventing notes',()=>{
 const song={events:[{tick:480,note:60,channel:2},{tick:0,note:67,channel:2},{tick:0,note:60,channel:2},{tick:0,note:60,channel:2},{tick:0,note:64,channel:2},{tick:150,note:65,channel:5},{tick:481,note:61,channel:2}]},original=JSON.stringify(song);
 assert.deepEqual(practiceSteps(song,2),[{tick:0,notes:[60,64,67]},{tick:480,notes:[60]},{tick:481,notes:[61]}]);assert.deepEqual(practiceSteps(song,5),[{tick:150,notes:[65]}]);assert.deepEqual(practiceSteps(song,6),[]);assert.equal(JSON.stringify(song),original);assert.throws(()=>new WaitPractice([]));
});
test('wrong held pitches block, releases never advance, exact chord requires fresh simultaneous held pitches',()=>{
 const p=new WaitPractice([{tick:0,notes:[60,64,67]},{tick:480,notes:[60]}]);p.press('wrong',66);p.press('a',60);p.press('b',64);p.press('c',67);assert.equal(p.index,0);assert.equal(p.errors,1);assert.deepEqual(p.snapshot().wrong,[66]);p.release('wrong');assert.equal(p.index,0);
 p.release('b');assert.equal(p.press('b',64),true);assert.equal(p.index,1);assert.deepEqual(p.snapshot().stale,[60]);assert.deepEqual(p.snapshot().wrong,[64,67]);p.release('b');p.release('c');p.press('duplicate',60);assert.equal(p.index,1,'fresh second source cannot satisfy a stale held repeated pitch');p.release('a');assert.equal(p.index,1);p.release('duplicate');assert(p.press('a',60));assert(p.complete);assert.equal(p.snapshot().wrong.length,0);assert(!p.press('other',70));assert.equal(p.errors,1);
});
test('out of-order releases, duplicate key-down, cancellation and fit range',()=>{
 const p=new WaitPractice([{tick:0,notes:[60,64]},{tick:120,notes:[64]}]);p.press('a',60);assert(!p.press('a',60));p.release('a');p.press('b',64);assert.equal(p.index,0);p.clearHeld();assert.deepEqual(p.snapshot().pressed,[]);p.press('a',60);assert(p.press('b',64));p.clearHeld();assert.equal(p.index,1);assert(p.press('b',64));assert(p.complete);
 assert.deepEqual(fitPracticeRange([24,96],48,36),{count:76,start:24});assert.deepEqual(fitPracticeRange([21,108],48,24),{count:88,start:21});assert.deepEqual(fitPracticeRange([60,64,67],48,24),{count:24,start:48});assert.equal(fitPracticeRange([110],48,24),null);assert.equal(fitPracticeRange([],48,24),null);
});

test('marker section uses exact inclusive start/exclusive end, outside-piano targets remain mandatory',async()=>{
 const {practicePlan}=await import('../src/wait-practice.js');const song={events:[{tick:479,note:60,length:1000,channel:2},{tick:480,note:110,channel:2},{tick:480,note:64,channel:2},{tick:950,note:67,channel:2},{tick:960,note:69,channel:2},{tick:500,note:70,channel:3}]};const before=JSON.stringify(song),plan=practicePlan(song,2,{start:480,end:960});assert.deepEqual(plan.steps,[{tick:480,notes:[64,110]},{tick:950,notes:[67]}]);assert.deepEqual(plan.outside,[110]);assert.deepEqual(plan.bounds,{start:480,end:960});assert.equal(practicePlan(song,2,{start:1000,end:1200}).steps.length,0);assert.deepEqual(practiceSteps(song,2,{start:960,end:480}),[]);assert.equal(JSON.stringify(song),before);
 const p=new WaitPractice(plan.steps);p.press('a',64);assert.equal(p.index,0);p.press('b',110);assert.equal(p.index,1);p.release('a');p.release('b');p.press('c',67);assert(p.complete);
});
