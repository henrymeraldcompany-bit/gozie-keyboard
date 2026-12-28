import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultKeyboardFX,normalizeKeyboardFX,harmonyPitches,arpPattern,echoPattern,chordPool} from '../src/keyboard-effects.js';
import {makeChord,CHORD_TYPES} from '../src/music.js';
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

test('close and open lower support follow actual chord tones and preserve melody on top',()=>{
 const c=makeChord(0),m=makeChord(0,'minor'),d=makeChord(0,'dim'),seven=makeChord(0,'7');
 assert.deepEqual(harmonyPitches(60,c,0,'closeLower'),[60,55,52]);assert.deepEqual(harmonyPitches(60,c,0,'openLower'),[60,55,40]);
 assert.deepEqual(harmonyPitches(60,m,0,'closeLower'),[60,55,51]);assert.deepEqual(harmonyPitches(60,m,0,'openLower'),[60,55,39]);
 assert.deepEqual(harmonyPitches(60,d,0,'closeLower'),[60,54,51]);assert.deepEqual(harmonyPitches(62,m,2,'openLower'),[62,57,41]);
 // A non-chord melody pitch is still kept exactly and has genuine lower support.
 assert.deepEqual(harmonyPitches(64,m,0,'closeLower'),[64,63,60]);
 assert.deepEqual(harmonyPitches(0,c,0,'closeLower'),[0]);assert.deepEqual(harmonyPitches(4,c,0,'openLower'),[4,0]);assert.deepEqual(harmonyPitches(7,c,0,'openLower'),[7,4,0]);
 assert.deepEqual(harmonyPitches(60,seven,0,'closeLower'),[60,58,55]);assert.deepEqual(harmonyPitches(60,seven,0,'openLower'),[60,58,43]);assert.deepEqual(harmonyPitches(60,makeChord(0,'sus4'),0,'closeLower'),[60,55,53]);assert.deepEqual(harmonyPitches(60,makeChord(0,'sus2'),0,'openLower'),[60,55,38]);
 for(const ch of Object.keys(CHORD_TYPES).flatMap(type=>Array.from({length:12},(_,root)=>makeChord(root,type))))for(let t=-12;t<=12;t++)for(let n=0;n<128;n++){
  const a=harmonyPitches(n,ch,t,'closeLower'),b=harmonyPitches(n,ch,t,'openLower'),classes=new Set(ch.intervals.map(x=>((ch.root+x+t)%12+12)%12));
  for(const pitches of [a,b]){assert.equal(pitches[0],n);assert(pitches.length<=3);assert.equal(new Set(pitches).size,pitches.length);assert.equal(new Set(pitches.map(x=>x%12)).size,pitches.length);assert(pitches.slice(1).every(x=>x>=0&&x<n&&classes.has(x%12)))}
  assert.equal(a.length,b.length);assert.equal(a[1],b[1]);if(a.length===3)assert.equal(b[2],a[2]>=12?a[2]-12:a[2]);
 }
});
test('lower voicing modes persist independently through exact project and Keyboard Freeze',()=>{
 for(const mode of ['closeLower','openLower']){const p=emptyProject();p.settings.keyboardFX={...defaultKeyboardFX(),harmonyMode:mode};p.registrations=[p.settings];const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(restored.settings.keyboardFX,p.settings.keyboardFX);assert.deepEqual(restored.registrations[0].keyboardFX,p.settings.keyboardFX);assert.equal(registrationRecall(emptyProject().settings,restored.settings,{enabled:false}).keyboardFX.harmonyMode,mode);assert.equal(registrationRecall(emptyProject().settings,restored.settings,{enabled:true,categories:['keyboard']}).keyboardFX.harmonyMode,'legacy')}
});
