import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultMidiPrefs,normalizeMidiPrefs,controllerBindings,editController,addController,removeController,decodeMidi,MidiControlLatch,freeControlCC} from '../src/midi-routing.js';
import {registrationRecall} from '../src/registration-memory.js';
import {emptyProject,validateProject} from '../src/project.js';
test('legacy first binding migrates with exact original edge behavior; seven added rows max',()=>{
 let p=normalizeMidiPrefs({controlCC:80,controlAction:'fill'});
 assert.deepEqual(controllerBindings(p)[0],{cc:80,action:'fill',min:0,max:127,invert:false});
 for(let i=0;i<7;i++)p=addController(p);assert.equal(controllerBindings(p).length,8);assert.throws(()=>addController(p));
 p=removeController(p,4);assert.equal(controllerBindings(p).length,7);assert.equal(controllerBindings(p)[0].action,'fill');
});
test('active controller ownership, reserved CC and continuous target conflicts are rejected atomically',()=>{
 let p=addController(defaultMidiPrefs());p=editController(p,0,{action:'master',cc:80});
 for(const cc of [0,1,6,32,38,64,96,97,98,99,100,101,120])assert.throws(()=>editController(p,1,{action:'fill',cc}));
 assert.throws(()=>editController(p,1,{action:'fill',cc:80}));assert.throws(()=>editController(p,1,{action:'master',cc:81}));assert.throws(()=>editController(p,1,{min:100,max:90}));
 const corrupted=normalizeMidiPrefs({...p,bindings:[{cc:80,action:'fill'},{cc:64,action:'start'},{cc:81,action:'master'},{cc:82,action:'dynamics'},{cc:83,action:'off'}]});
 assert.deepEqual(controllerBindings(corrupted).map(x=>x.action),['master','off','off','off','dynamics','off']);
 assert.equal(freeControlCC(81,p),true);assert.equal(controllerBindings(normalizeMidiPrefs({bindings:'bad'})).length,1);
});
test('inverted and clipped continuous range, distinct actions, global channel and per-port edges',()=>{
 let p=addController({...defaultMidiPrefs(),inputChannel:3});p=editController(p,0,{cc:80,action:'master',min:20,max:100,invert:true});p=editController(p,1,{cc:81,action:'nextMain',min:10,max:110,invert:true});
 assert.equal(decodeMidi([0xb1,80,60],p),null);assert.equal(decodeMidi([0xb2,80,60],p).value,.5);assert.equal(decodeMidi([0xb2,80,0],p).value,1);assert.equal(decodeMidi([0xb2,80,127],p).value,0);
 const m=decodeMidi([0xb2,81,10],p),l=new MidiControlLatch();assert.equal(m.on,true);assert.equal(m.action,'nextMain');assert.equal(l.receive('a',3,81,m.on),true);assert.equal(l.receive('a',3,81,m.on),false);assert.equal(l.receive('b',3,81,m.on),true);
 l.clear('a',3);assert.equal(l.receive('a',3,81,true),true);assert.equal(l.receive('b',3,81,true),false);assert.equal(l.receive('b',3,81,decodeMidi([0xb2,81,110],p).on),false);assert.equal(l.receive('b',3,81,true),true);
 const a=emptyProject();a.settings.midiPrefs=p;a.registrations=[a.settings];const restored=validateProject(JSON.parse(JSON.stringify(a)));assert.deepEqual(restored.settings.midiPrefs,p);assert.deepEqual(restored.registrations[0].midiPrefs,p);const neutral=emptyProject().settings;assert.deepEqual(registrationRecall(neutral,restored.settings,{enabled:true,categories:['midi']}).midiPrefs,neutral.midiPrefs);assert.deepEqual(registrationRecall(neutral,restored.settings,{enabled:false}).midiPrefs,p);
});
