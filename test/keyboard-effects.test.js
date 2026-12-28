import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultKeyboardFX,normalizeKeyboardFX,harmonyPitches,arpPattern,echoPattern,chordPool} from '../src/keyboard-effects.js';
import {makeChord} from '../src/music.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
test('legacy, chord-quality third, duet/block and octave produce distinct exact harmony notes',()=>{
 const c=makeChord(0),m=makeChord(0,'minor'),dim=makeChord(0,'dim');assert.deepEqual(harmonyPitches(60,c,0,'legacy'),[60,63]);assert.deepEqual(harmonyPitches(60,c,0,'third'),[60,64]);assert.deepEqual(harmonyPitches(60,m,0,'third'),[60,63]);assert.deepEqual(harmonyPitches(62,m,2,'duet'),[62,65]);assert.deepEqual(harmonyPitches(60,dim,0,'block'),[60,63,66]);assert.deepEqual(harmonyPitches(62,m,2,'block'),[62,65,69]);assert.deepEqual(harmonyPitches(120,c,0,'octave'),[120,108]);assert.deepEqual(chordPool(127,c),[127]);assert.deepEqual(harmonyPitches(60,m,0,'echo'),[60]);
});
test('tempo-relative distinct arp direction, gate, cycles and echo decay, classic remains exact',()=>{
 const c=makeChord(0,'minor'),d=defaultKeyboardFX();const a=arpPattern(60,c,0,.8,120,{...d,arpMode:'upDown',arpDivision:'eighth',arpGate:.5,arpCycles:2});assert.deepEqual(a.map(e=>e.note),[60,63,67,63,60,63,67,63]);assert.deepEqual(a.map(e=>e.offset),[0,.25,.5,.75,1,1.25,1.5,1.75]);assert(a.every(e=>e.duration===.125));
 assert.deepEqual(arpPattern(60,c,0,.8,90,{...d,arpMode:'down'}).map(e=>e.note),[67,63,60]);assert.deepEqual(arpPattern(60,c,0,.8,90,{...d,arpMode:'up'}).map(e=>e.note),[60,63,67]);
 assert.deepEqual(arpPattern(60,c,0,.8,180,d).map(e=>[e.note,e.offset,e.duration]),[[60,0,.22],[64,.14,.22],[67,.28,.22]]);
 const echo=echoPattern(60,.8,120,{...d,echoDivision:'quarter',echoRepeats:3,echoDecay:.5,echoGate:.5});assert.deepEqual(echo.map(e=>[e.note,e.offset,e.duration,e.velocity]),[[60,.5,.25,.4],[60,1,.25,.2],[60,1.5,.25,.1]]);
});
test('FX preferences safely normalize and preserve project and Keyboard Freeze',()=>{
 const d=defaultKeyboardFX(),p=emptyProject();assert.deepEqual(normalizeKeyboardFX({harmonyMode:'bad',arpGate:99,arpCycles:100}),{...d,arpGate:1});p.settings.keyboardFX={...d,harmonyMode:'block',arpMode:'down',arpCycles:4};p.registrations=[p.settings];const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(restored.settings.keyboardFX,p.settings.keyboardFX);assert.deepEqual(restored.registrations[0].keyboardFX,p.settings.keyboardFX);
 const current=emptyProject().settings;assert.deepEqual(registrationRecall(current,restored.settings,{enabled:true,categories:['keyboard']}).keyboardFX,d);assert.deepEqual(registrationRecall(current,restored.settings,{enabled:false}).keyboardFX,p.settings.keyboardFX);
 const legacy=structuredClone(p);delete legacy.settings.keyboardFX;assert.deepEqual(validateProject(legacy).settings.keyboardFX,d);
});
