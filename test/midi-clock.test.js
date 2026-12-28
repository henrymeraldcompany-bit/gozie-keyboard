import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MidiClockFollower,MIDI_CLOCK as M} from '../src/midi-clock.js';
const fixture=(opts={})=>{const steps=[],starts=[],stops=[],states=[];const f=new MidiClockFollower({onStep:(at,bpm,step)=>{steps.push({at,bpm,step});return opts.onStep?.(at,bpm,step)},onStart:fresh=>starts.push(fresh),onStop:reason=>stops.push(reason),onStatus:s=>states.push(s),...opts});return {f,steps,starts,stops,states}};
test('24 PPQN, tempo tracking, opt-in and phase anchored to Start, Continue resumes and Stop pauses',()=>{
 const {f,steps,starts,stops}=fixture();const interval=60000/(120*24);
 f.receive(M.start,0);f.receive(M.pulse,1);assert.equal(steps.length,0);
 f.enable();for(let i=0;i<8;i++)f.receive(M.pulse,100+i*interval);assert.equal(f.status,'locked');assert(Math.abs(f.bpm-120)<.01);assert.equal(steps.length,0);
 let t=100+8*interval;f.receive(M.start,t-1);for(let i=0;i<25;i++)f.receive(M.pulse,t+i*interval);
 assert.deepEqual(steps.map(x=>x.step),[0,1,2,3,4]);assert(Math.abs(steps[4].at-steps[0].at-500)<.001);assert.deepEqual(starts,[true]);
 t+=25*interval;f.receive(M.stop,t-1);for(let i=0;i<12;i++)f.receive(M.pulse,t+i*interval);assert.equal(steps.length,5);assert.deepEqual(stops,['stopped']);
 t+=12*interval;f.receive(M.continue,t-1);for(let i=0;i<6;i++)f.receive(M.pulse,t+i*interval);assert.deepEqual(starts,[true,false]);assert.equal(steps.at(-1).step,5);
 t+=6*interval;f.receive(M.start,t-1);f.receive(M.pulse,t);assert.equal(steps.at(-1).step,0);assert.equal(starts.at(-1),true);
});
test('swing uses fractional pulse positions; jitter smoothed and tempo change converges',()=>{
 const {f,steps}=fixture({swing:()=>.625});f.enable();f.receive(M.start,0);
 const dt=60000/(120*24),jitter=[0,1.2,-.9,.5,-1.4,.8];
 for(let i=0;i<=48;i++)f.receive(M.pulse,10+i*dt+jitter[i%6]);
 assert.equal(steps.length,9);assert(Math.abs(steps[1].at-steps[0].at-7.5*dt)<7);assert(Math.abs(steps[2].at-steps[0].at-12*dt)<7);assert(Math.abs(f.bpm-120)<2);
 const slower=60000/(90*24);for(let i=1;i<=60;i++)f.receive(M.pulse,10+48*dt+i*slower);
 assert(Math.abs(f.bpm-90)<.2);assert(Math.abs(steps.at(-1).at-steps.at(-3).at-12*slower)<5);
});
test('loss, stale messages, no transport auto-resume, first Continue and no-clock Start timeout',()=>{
 const {f,steps,stops,starts}=fixture();f.enable();f.receive(M.start,1);assert(f.check(500));assert.equal(f.status,'lost');assert.deepEqual(stops,['lost']);
 f.receive(M.pulse,501);assert.equal(steps.length,0);assert.equal(f.receive(M.start,1,600),false);assert.equal(f.receive(M.pulse,501,502),false);
 f.receive(M.continue,510);f.receive(M.pulse,521);assert.equal(steps.length,1);assert.equal(starts.at(-1),true);
 f.receive(M.pulse,1000);assert.equal(f.running,false);assert.equal(steps.length,1);assert.deepEqual(stops,['lost','lost']);
 f.receive(M.continue,1010);f.disable();assert.equal(stops.at(-1),'off');assert.equal(f.status,'off');assert.equal(f.receive(M.start,1020),false);
});
test('natural ending resets phase for next transport, source can change without dangling state',()=>{
 const steps=[];const f=new MidiClockFollower({onStep:(at,bpm,step)=>{steps.push(step);return step<1}});f.enable();f.receive(M.start,0);for(let i=0;i<20;i++)f.receive(M.pulse,5+i*20);assert.deepEqual(steps,[0,1]);assert.equal(f.status,'stopped');f.receive(M.continue,410);f.receive(M.pulse,420);assert.deepEqual(steps,[0,1,0]);f.disable();f.enable();assert.equal(f.bpm,null);assert(!f.running);
});

test('explicit stop or disarm after graceful ending still notifies tail cancellation',()=>{
 const stops=[];const f=new MidiClockFollower({onStep:()=>false,onStop:r=>stops.push(r)});f.enable();f.receive(M.start,0);f.receive(M.pulse,10);assert.equal(f.status,'stopped');assert.deepEqual(stops,[]);f.receive(M.stop,20);assert.deepEqual(stops,['stopped']);f.disable();assert.deepEqual(stops,['stopped','off']);
});
