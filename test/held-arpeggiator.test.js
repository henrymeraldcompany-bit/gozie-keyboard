import test from 'node:test';import assert from 'node:assert/strict';
import {HeldArpPool,isHeldArpMode,HELD_ARP_MODES,lateHeldArpSteps} from '../src/held-arpeggiator.js';
import {normalizeKeyboardFX,defaultKeyboardFX,arpPattern,arpStepSeconds} from '../src/keyboard-effects.js';
import {makeChord} from '../src/music.js';import {emptyProject,validateProject} from '../src/project.js';import {registrationRecall} from '../src/registration-memory.js';
const fill=()=>{const p=new HeldArpPool();p.add('g',{note:67,velocity:.8});p.add('c',{note:60,velocity:.5,externalToken:4});p.add('e',{note:64,velocity:.6});return p};
test('continuous held order modes repeat actual held pitches and do not duplicate endpoints',()=>{
 for(const [mode,expect] of [['heldUp',[60,64,67,60,64,67]],['heldDown',[67,64,60,67,64,60]],['heldUpDown',[60,64,67,64,60,64]],['heldPlayed',[67,60,64,67,60,64]]]){const p=fill();assert.deepEqual(Array.from({length:6},()=>p.next(mode).note),expect)}
 const p=new HeldArpPool();p.add(1,{note:60,velocity:.8});p.add(2,{note:62,velocity:.8});assert.deepEqual(Array.from({length:6},()=>p.next('heldUpDown').note),[60,62,60,62,60,62]);p.remove(2);assert.deepEqual(Array.from({length:3},()=>p.next('heldUpDown').note),[60,60,60]);p.remove(1);assert.equal(p.next('heldUpDown'),null)
});
test('duplicate notes keep independent owners, strongest velocity, and explicit local routing tokens',()=>{
 const p=fill();assert(p.add('c2',{note:60,velocity:.9,externalToken:null}));assert(!p.add('c2',{note:60,velocity:.6,externalToken:8}));const n=p.next('heldUp');assert.equal(n.note,60);assert.equal(n.velocity,.9);assert.deepEqual([...n.tokens],[4]);p.remove('c');assert(p.hasNote(60));assert.equal(p.notes().find(x=>x.note===60).tokens.size,0);assert.equal(p.notes().length,3);p.remove('c2');assert(!p.hasNote(60));assert.equal(p.next('heldUp').note,64)
});
test('pool changes preserve cursor direction/played order and allow future step rollback',()=>{
 const p=fill();const a=p.next('heldUp');assert.equal(a.note,60);const cursor=p.snapshot();assert.equal(p.next('heldUp').note,64);p.remove('e');p.add('d',{note:62,velocity:.7});p.restore(cursor);assert.equal(p.next('heldUp').note,62);assert.equal(p.next('heldUp').note,67);
 const q=fill();assert.equal(q.next('heldPlayed').note,67);q.remove('g');assert.equal(q.next('heldPlayed').note,60);q.add('g2',{note:67,velocity:.8});assert.deepEqual([q.next('heldPlayed').note,q.next('heldPlayed').note],[64,67]);q.clear();assert.equal(q.size,0);assert.equal(q.next('heldUp'),null)
});
test('held pool bounded and modes retain legacy default, exact tempo, project/registration freeze',()=>{
 const p=new HeldArpPool();for(let i=0;i<256;i++)assert(p.add(i,{note:i%128,velocity:.8}));assert(!p.add(257,{note:1,velocity:.8}));assert.equal(p.notes().length,128);assert.equal(arpStepSeconds('sixteenth',120),.125);assert.equal(arpStepSeconds('triplet',90),60/90/3);assert.equal(defaultKeyboardFX().arpMode,'legacy');
 for(const [mode] of HELD_ARP_MODES){assert(isHeldArpMode(mode));const fx=normalizeKeyboardFX({arpMode:mode,arpDivision:'eighth',arpGate:.45});assert.equal(fx.arpMode,mode);assert.deepEqual(arpPattern(60,makeChord(),0,.8,120,fx),[]);const project=emptyProject();project.settings.keyboardFX=fx;project.registrations=[project.settings];const r=validateProject(JSON.parse(JSON.stringify(project)));assert.deepEqual(r.settings.keyboardFX,fx);assert.deepEqual(r.registrations[0].keyboardFX,fx);assert.equal(registrationRecall(emptyProject().settings,r.settings,{enabled:true,categories:['keyboard']}).keyboardFX.arpMode,'legacy')}
});

test('late held arp skips stale grid onsets even if their gate has not ended',()=>{
 assert.equal(lateHeldArpSteps(1,.98,.25),0);
 assert.equal(lateHeldArpSteps(1,1.018,.25),0);
 assert.equal(lateHeldArpSteps(1,1.12,.25),1);
 assert.equal(lateHeldArpSteps(1,1.51,.25),2);
 assert.equal(lateHeldArpSteps(1,1.64,.25),3);
 assert.equal(lateHeldArpSteps(1,1.009,.05),1);
 assert.equal(lateHeldArpSteps(1,1.003,.05),0);
 for(let i=0;i<1000;i++){const dt=.05+(i%30)*.01,now=1+i*.007,skip=lateHeldArpSteps(1,now,dt),grid=1+dt*skip;assert(grid>=now-Math.min(.025,dt*.1)-1e-9);assert(grid<now+dt+1e-9)}
});
