import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MidiRouter,defaultMidiPrefs,normalizeMidiPrefs,decodeMidi,performanceChannel} from '../src/midi-routing.js';
import {emptyProject,validateProject} from '../src/project.js';
function rig(){
 let now=0,serial=0;const tasks=new Map(),messages=[],errors=[];
 const router=new MidiRouter({now:()=>now,setTimer:(fn,ms)=>{const id=++serial;tasks.set(id,{fn,t:now+ms});return id},clearTimer:id=>tasks.delete(id),onError:e=>errors.push(e)});
 const port={state:'connected',send:b=>messages.push({at:now,bytes:[...b]})};
 const advance=t=>{for(;;){const due=[...tasks].filter(([,x])=>x.t<=t).sort((a,b)=>a[1].t-b[1].t)[0];if(!due)break;now=due[1].t;tasks.delete(due[0]);due[1].fn()}now=t};
 return {router,port,advance,messages,errors,tasks,bytes:()=>messages.map(x=>x.bytes)};
}
test('MIDI output is silent until a connected device is explicitly enabled',()=>{
 const r=rig();assert(!r.router.noteOn('a',1,60,.8));r.router.duration(1,60,.5,0,.1);assert(!r.router.startClock(0,()=>120));assert.deepEqual(r.bytes(),[]);
 assert(!r.router.enable({state:'disconnected',send(){throw Error('never')}}));assert(r.router.enable(r.port));assert.deepEqual(r.bytes(),[]);
 assert(r.router.noteOn('a',3,60,1));assert.deepEqual(r.bytes(),[[0x92,60,127]]);r.router.noteOff('a');assert.deepEqual(r.bytes().at(-1),[0x82,60,0]);
 r.router.disable();const n=r.messages.length;r.router.noteOn('b',3,61,1);r.advance(2000);assert.equal(r.messages.length,n);
});
test('overlapping voice ownership and group cancellation avoid premature or stuck external notes',()=>{
 const r=rig();r.router.enable(r.port);r.router.noteOn('one',1,60,.7,'keyboard');r.router.noteOn('two',1,60,.8,'arranger');
 r.router.stopGroup('arranger');assert.equal(r.messages.length,1);r.router.noteOff('one');assert.deepEqual(r.bytes().at(-1),[0x80,60,0]);
 r.router.duration(10,36,.9,20,.15,'pads');r.advance(20);assert.deepEqual(r.bytes().at(-1),[0x99,36,114]);
 r.router.duration(10,42,.5,50,.1,'pads');r.router.stopGroup('pads');assert.deepEqual(r.bytes().at(-1),[0x89,36,0]);const n=r.messages.length;r.advance(500);assert.equal(r.messages.length,n);
});
test('timed notes at native channels, exact duration and general panic controls',()=>{
 const r=rig();r.router.enable(r.port);r.router.duration(16,71,.5,100,.25,'sequence');r.advance(99);assert.equal(r.messages.length,0);r.advance(100);assert.deepEqual(r.bytes(),[[0x9f,71,64]]);
 r.advance(349);assert.equal(r.messages.length,1);r.advance(350);assert.deepEqual(r.bytes()[1],[0x8f,71,0]);
 r.router.sustain([1,1,0],true);r.router.bend([1],2);assert.deepEqual(r.bytes().slice(-2),[[0xb0,64,127],[0xe0,127,127]]);
 r.router.noteOn('b',2,42,.5);r.router.panic();assert(r.bytes().some(b=>b[0]===0x81&&b[1]===42));assert(r.bytes().some(b=>b[0]===0xb1&&b[1]===123));assert(r.bytes().some(b=>b[0]===0xb0&&b[1]===64&&b[2]===0));assert.equal(r.tasks.size,0);assert.equal(r.router.notes.size,0);
});
test('clock emits Start, 24 PPQN, Stop and no pulses after stop; cancellation before Start is silent',()=>{
 const r=rig();r.router.enable(r.port);r.router.startClock(100,()=>120);r.advance(99);assert.equal(r.messages.length,0);r.advance(599);
 assert.deepEqual(r.bytes()[0],[0xfa]);assert.equal(r.bytes().filter(x=>x[0]===0xf8).length,24);
 r.router.stopClock();assert.deepEqual(r.bytes().at(-1),[0xfc]);const n=r.messages.length;r.advance(1000);assert.equal(r.messages.length,n);
 r.router.startClock(1200,()=>120);r.router.stopClock();r.advance(1400);assert.equal(r.messages.length,n);
});
test('input channel and transpose mapping, sustain CC, zero-velocity release, bend and no realtime forwarding',()=>{
 const p=normalizeMidiPrefs({inputChannel:2,inputTranspose:3,sustainCC:66});
 assert.equal(decodeMidi([0x90,60,80],p),null);assert.deepEqual(decodeMidi([0x91,60,100],p),{kind:'on',channel:2,rawNote:60,note:63,velocity:100/127});
 assert.deepEqual(decodeMidi([0x91,60,0],p),{kind:'off',channel:2,rawNote:60,allowed:true});
 assert.equal(decodeMidi([0x81,60,0],{...p,inputChannel:1}).allowed,false);
 assert.deepEqual(decodeMidi([0xb1,66,127],p),{kind:'sustain',channel:2,on:true});
 assert.equal(decodeMidi([0xb1,64,127],p),null);assert.equal(decodeMidi([0xb1,123,0],p).kind,'panic');assert.equal(decodeMidi([0xe1,0,64],p).value,0);
 for(const m of [[0xf8],[0xf0,1,2],[0x91,300,1]])assert.equal(decodeMidi(m,p),null);
});
test('route preferences validate and round-trip, but selected device/activation never persists',()=>{
 const malformed={inputChannel:99,inputTranspose:-90,sustainCC:123,channels:[4,17,0],clock:true,deviceId:'private-device',enabled:true};
 assert.deepEqual(normalizeMidiPrefs(malformed),{...defaultMidiPrefs(),channels:[4,2,0,4,10,5,6,7,8,0],clock:true});
 const p=emptyProject();p.settings.midiPrefs=malformed;p.registrations=[p.settings];p.playlist=[{name:'MIDI routing',setup:p.settings}];
 const a=validateProject(JSON.parse(JSON.stringify(p)));for(const setup of [a.settings,a.registrations[0],a.playlist[0].setup]){assert.deepEqual(setup.midiPrefs,normalizeMidiPrefs(malformed));assert(!Object.hasOwn(setup.midiPrefs,'deviceId'));assert(!Object.hasOwn(setup.midiPrefs,'enabled'))}
 const old={...a.settings};delete old.midiPrefs;assert.deepEqual(validateProject({version:1,settings:old},a).settings.midiPrefs,a.settings.midiPrefs);assert.equal(performanceChannel(a.settings.midiPrefs,4),10);
});
test('send errors disable output, abort pending messages, and attempt cleanup only on previously used channels',()=>{
 const r=rig();r.router.enable(r.port);r.router.noteOn('a',2,60,.5);const original=r.port.send;r.port.send=b=>{if(b[0]===0x92)throw Error('device unavailable');original(b)};
 r.router.duration(3,62,.4,50,.2,'pads');r.router.duration(4,63,.4,100,.2,'pads');r.advance(1000);
 assert.equal(r.router.enabled,false);assert.equal(r.tasks.size,0);assert.equal(r.errors.length,1);assert(r.bytes().some(b=>b[0]===0xb1&&b[1]===123));assert(!r.bytes().some(b=>b[0]===0x93));
});
