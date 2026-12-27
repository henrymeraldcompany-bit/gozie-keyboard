import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultScale,normalizeScale,scaleOffsets,tunedFrequency,editScaleDegree,saveScale,normalizeScaleBank,noteCents} from '../src/scale-tuning.js';
import {defaultState,frequency} from '../src/music.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
import {decodeMidi,defaultMidiPrefs,normalizeMidiPrefs,MidiControlLatch} from '../src/midi-routing.js';
test('equal temperament remains exact, all scales preserve A pitch and octave ratios',()=>{
 for(let n=0;n<128;n++)assert(Math.abs(tunedFrequency(n,440,defaultScale())-frequency(n))<1e-9);
 for(const preset of ['equal','just','pythagorean','quarter','custom'])for(let root=0;root<12;root++){const scale={...defaultScale(),preset,root};assert.equal(tunedFrequency(69,432,scale),432);assert(Math.abs(tunedFrequency(84,440,scale)/tunedFrequency(72,440,scale)-2)<1e-10)}
});
test('root-relative just and Pythagorean fifths/thirds and quarter-tone example',()=>{
 const just={...defaultScale(),preset:'just',root:9},p={...just,preset:'pythagorean'},q={...just,preset:'quarter'};
 assert(Math.abs(tunedFrequency(73,440,just)/440-5/4)<.00001);assert(Math.abs(tunedFrequency(76,440,p)/440-1.5)<.00001);
 assert(Math.abs(tunedFrequency(73,440,p)/440-81/64)<.00001);assert(Math.abs(noteCents(71,q)+50)<1e-9);
 assert.equal(scaleOffsets(just).length,12);const edited=editScaleDegree(just,4,22);assert.equal(edited.preset,'custom');assert.equal(edited.custom[4],22);assert.notEqual(scaleOffsets(just)[4],22);
});
test('named independent presets and project/registration Freeze migration',()=>{
 const old=emptyProject();delete old.settings.scale;delete old.settings.scaleBank;assert.deepEqual(validateProject(old).settings.scale,defaultScale());
 const x=defaultState();x.scale=editScaleDegree({...defaultScale(),root:9},2,-50);x.scaleBank=saveScale([], 'Original',x.scale);x.scaleBank=saveScale(x.scaleBank,'Original',x.scale);
 assert.equal(x.scaleBank[1].name,'Original (2)');x.scale.custom[2]=-20;assert.equal(x.scaleBank[0].scale.custom[2],-50);
 const p=emptyProject();p.settings=x;p.registrations=[{...x,scale:defaultScale()}];p.playlist=[{name:'Scale song',setup:x}];const out=validateProject(p);assert.equal(out.settings.scale.custom[2],-20);assert.equal(out.settings.scaleBank[0].scale.custom[2],-50);
 assert.deepEqual(registrationRecall(x,out.registrations[0],{enabled:true,categories:['keyboard']}).scale,x.scale);
 const recall=registrationRecall(x,out.registrations[0],{enabled:false});assert.equal(recall.scale.preset,'equal');assert.deepEqual(recall.scaleBank,x.scaleBank);
 assert.throws(()=>normalizeScale({...x.scale,custom:Array(12).fill(101)}),/Invalid scale tuning/);assert.throws(()=>normalizeScaleBank([...x.scaleBank,x.scaleBank[0]]),/Invalid scale name/);
});
test('controller mapping only triggers opted-in incoming channel and rising edge, sustain has priority',()=>{
 const p=normalizeMidiPrefs({...defaultMidiPrefs(),inputChannel:2,controlCC:80,controlAction:'start'});assert.equal(decodeMidi([0xb0,80,127],p),null);assert.equal(decodeMidi([0xb1,80,127],defaultMidiPrefs()),null);
 assert.deepEqual(decodeMidi([0xb1,80,127],p),{kind:'control',channel:2,cc:80,on:true,action:'start'});
 assert.equal(decodeMidi([0xb1,80,127],{...p,sustainCC:80}).kind,'sustain');
 const m=new MidiControlLatch();assert(m.receive('a',2,80,true));assert(!m.receive('a',2,80,true));assert(!m.receive('a',2,80,false));assert(m.receive('a',2,80,true));m.clear('a',2);assert(m.receive('a',2,80,true));assert(!m.receive('a',2,80,true));
});
