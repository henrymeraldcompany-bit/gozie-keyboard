import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveExpression,defaultExpression,expressionSignal,expressiveCutoff,expressiveVelocity,MidiExpressionTracker,continuousPitchAllowed,continuousRateAt} from '../src/performance-expression.js';
import {decodeMidi,defaultMidiPrefs,normalizeMidiPrefs} from '../src/midi-routing.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
test('neutral old performance and bounded expressive depth, gain, velocity and glide',()=>{
 assert.deepEqual(resolveExpression(),defaultExpression());assert.deepEqual(expressionSignal(undefined,1,1),{cutoffOctaves:0,depth:0,rate:5.5,gain:1});assert.equal(expressiveVelocity(.5),.5);
 const p=resolveExpression({modDepth:999,pressureVibrato:50,pressureGain:2,modRate:0,glide:10,legato:true,velocityCurve:2});assert.equal(p.modDepth,150);assert.equal(p.modRate,.3);assert.equal(p.glide,.25);assert.equal(p.pressureGain,1);assert(p.legato);assert.deepEqual(expressionSignal(p,.5,1),{cutoffOctaves:0,depth:125,rate:.3,gain:2});assert.equal(expressiveVelocity(.5,p),.25);
});
test('standard CC1, channel pressure length two, poly pressure and explicit disabled/filter/conflict mapping',()=>{
 const def=defaultMidiPrefs();assert.deepEqual(decodeMidi([0xb0,1,127],def),{kind:'modulation',channel:1,cc:1,value:1});assert.equal(decodeMidi([0xd0,127],def),null);assert.equal(decodeMidi([0xa0,60,127],def),null);
 const p=normalizeMidiPrefs({inputChannel:2,modulationCC:11,pressureMode:'both'});assert.equal(decodeMidi([0xb0,11,127],p),null);assert.equal(decodeMidi([0xb1,1,127],p),null);assert.deepEqual(decodeMidi([0xb1,11,64],p),{kind:'modulation',channel:2,cc:11,value:64/127});
 assert.deepEqual(decodeMidi([0xd1,90],p),{kind:'channelPressure',channel:2,value:90/127});assert.deepEqual(decodeMidi([0xa1,62,80],p),{kind:'polyPressure',channel:2,rawNote:62,value:80/127});assert.equal(decodeMidi([0xd0,90],p),null);assert.equal(decodeMidi([0xa1,62],p),null);
 assert.equal(decodeMidi([0xb1,11,127],{...p,sustainCC:11}).kind,'sustain');assert.equal(decodeMidi([0xb1,11,127],{...p,controlCC:11,controlAction:'start'}).kind,'control');assert.equal(decodeMidi([0xb1,11,127],{...p,modulationCC:-1}),null);
});
test('channel and per-key pressure ownership stays independent and resets cleanly',()=>{
 const x=new MidiExpressionTracker(),a={port:'a:opaque',channel:2,rawNote:60},b={...a,rawNote:62},c={...a,channel:3},d={...a,port:'b'};
 x.setChannel(a.port,a.channel,.4);x.setChannel(c.port,c.channel,.6);x.setPoly(a.port,a.channel,a.rawNote,.9);assert.equal(x.pressure(a),.9);assert.equal(x.pressure(b),.4);assert.equal(x.pressure(c),.6);assert.equal(x.pressure(d),0);
 x.forgetPoly(a.port,a.channel,a.rawNote);assert.equal(x.pressure(a),.4);x.ownMod(a.port,a.channel);assert.equal(x.clear(c.port,c.channel),false);assert.equal(x.pressure(c),0);assert.equal(x.clear(a.port,a.channel),true);assert.equal(x.pressure(a),0);
});
test('project and registration freeze retain expression preferences but never live controller state',()=>{
 const p=emptyProject();p.settings.parts[0].expression={modDepth:80,pressureGain:.5,wheelFilter:1.2,pressureFilter:-.8,velocityFilter:2,velocityCurve:.75,legato:true,glide:.15};p.settings.parts[0].pressure=1;p.settings.modulation=1;p.settings.midiPrefs={...p.settings.midiPrefs,modulationCC:11,pressureMode:'both',liveWheel:1};p.registrations=[p.settings];p.playlist=[{name:'Expressive setup',setup:p.settings}];const valid=validateProject(JSON.parse(JSON.stringify(p)));
 for(const s of [valid.settings,valid.registrations[0],valid.playlist[0].setup]){assert.equal(s.parts[0].expression.modDepth,80);assert.equal(s.parts[0].expression.legato,true);assert.equal(s.parts[0].expression.wheelFilter,1.2);assert.equal(s.parts[0].expression.pressureFilter,-.8);assert.equal(s.parts[0].expression.velocityFilter,2);assert.equal(s.midiPrefs.pressureMode,'both');assert(!Object.hasOwn(s,'modulation'));assert(!Object.hasOwn(s.parts[0],'pressure'));assert(!Object.hasOwn(s.midiPrefs,'liveWheel'))}
 const live=emptyProject().settings,recall=registrationRecall(live,valid.registrations[0],{enabled:true,categories:['voices','midi']});assert.equal(recall.parts[0].expression,undefined);assert.equal(recall.midiPrefs.pressureMode,'off')
});

test('signed brightness modulation is independently bounded, neutral and velocity sensitive',()=>{
 const p=resolveExpression({wheelFilter:9,pressureFilter:-9,velocityFilter:2});
 assert.equal(p.wheelFilter,3);assert.equal(p.pressureFilter,-3);
 assert.equal(expressionSignal(p,1,0,1).cutoffOctaves,3);
 assert.equal(expressionSignal(p,0,1,1).cutoffOctaves,-3);
 assert.equal(expressionSignal(p,0,0,.25).cutoffOctaves,-1.5);
 assert.equal(expressionSignal(p,1,1,1).cutoffOctaves,0);
 assert.equal(expressiveCutoff(1000,48000,2),4000);
 assert.equal(expressiveCutoff(1000,48000,-2),250);
 assert.equal(expressiveCutoff(20000,22050,9),22050*.49);
 assert.equal(expressiveCutoff(20,48000,-9),20);
});

test('continuous legato enabled explicitly and bounded by origin register and harmonics',()=>{
 assert.equal(resolveExpression().continuousLegato,false);assert.equal(resolveExpression({continuousLegato:true}).continuousLegato,true);assert.equal(resolveExpression({continuousLegato:'yes'}).continuousLegato,false);
 assert(continuousPitchAllowed(220,440,44100,12));assert(continuousPitchAllowed(440,220,44100,12));assert(!continuousPitchAllowed(220,441,44100,12));assert(!continuousPitchAllowed(440,219,44100,12));assert(!continuousPitchAllowed(1200,1400,44100,12));assert(!continuousPitchAllowed(220,NaN,44100,12));
 const p=emptyProject();p.settings.parts[0].expression={continuousLegato:true,glide:.12};assert.equal(validateProject(p).settings.parts[0].expression.continuousLegato,true);
});

test('continuous rate schedule retains baseline and explicitly interpolates interrupted exponential glide',()=>{
 const ramp={from:2,to:4,start:.35,end:.47};assert.equal(continuousRateAt(ramp,.20),2);assert.equal(continuousRateAt(ramp,.35),2);assert(Math.abs(continuousRateAt(ramp,.41)-Math.sqrt(8))<1e-12);assert.equal(continuousRateAt(ramp,.47),4);assert.equal(continuousRateAt(ramp,.6),4);
 assert.equal(continuousRateAt({from:3,to:3,start:.4,end:.4},.4),3);
});
