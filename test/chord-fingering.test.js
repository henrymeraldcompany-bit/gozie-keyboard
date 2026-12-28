import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectChord,makeChord,CHORD_TYPES,defaultState,FINGERING_MODES} from '../src/music.js';
import {ChordGesture,chordEligible} from '../src/chord-fingering.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
const fixture=()=>{let now=0,next=0,held=new Map(),chord=makeChord(9);const timers=new Map(),commits=[];const tracker=new ChordGesture({now:()=>now,setTimer:(fn,ms)=>{timers.set(++next,{fn,at:now+ms});return next},clearTimer:id=>timers.delete(id),onChord:c=>{chord=c;commits.push(c.label)}});const tick=ms=>{const end=now+ms;while(true){const job=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!job||job[1].at>end)break;now=job[1].at;timers.delete(job[0]);job[1].fn()}now=end};const press=(note,mode,id=note)=>{held.set(id,note);return tracker.press(note,[...held.values()],mode,chord)},release=(id,opt)=>{held.delete(id);tracker.release([...held.values()],opt)},clear=()=>{for(const id of [...held.keys()])release(id);tracker.reset()};return {tracker,tick,press,release,clear,commits,get chord(){return chord}}};
test('legacy default remains permissive; strict exact chords, all supported pitch classes and incomplete retention',()=>{
 assert.equal(defaultState().fingering,'fingered');assert.equal(detectChord([48],'fingered').label,'C');assert.equal(detectChord([48,51],'fingered').label,'Cm');
 assert.equal(detectChord([48],'strict'),null);assert.equal(detectChord([48,60,72],'strict'),null);assert.equal(detectChord([48,55],'strict'),null);assert.equal(detectChord([48,49,55],'strict'),null);
 for(const [type,intervals] of Object.entries(CHORD_TYPES)){const c=detectChord(intervals.map(i=>48+i),'strict');assert(c);assert.equal(c.root,0);assert.equal(c.type,type)}
});
test('single finger gestures choose highest root, lower semitone/whole tone minor and seventh, invalid sets hold',()=>{
 for(const [ns,label] of [[[48],'C'],[[47,48],'Cm'],[[46,48],'C7'],[[46,47,48],'Cm7'],[[57,56],'Am']])assert.equal(detectChord(ns,'single').label,label);
 assert.equal(detectChord([48,52],'single'),null);assert.equal(detectChord([41,46,48],'single'),null);
 const f=fixture();f.press(48,'single');f.tick(4);f.release(48);assert.deepEqual(f.commits,['C']);f.press(48,'single');f.press(47,'single');f.tick(5);f.release(47);f.release(48);assert.deepEqual(f.commits,['C','Cm']);
 f.press(50,'single');f.release(50,{commitTap:false});f.tick(100);assert.deepEqual(f.commits,['C','Cm']);
});
test('strict settling commits only complete final voicing, note-off and duplicate sources never choose another',()=>{
 const f=fixture();f.press(48,'strict');f.tick(10);f.press(52,'strict');f.tick(10);f.press(55,'strict');f.tick(10);f.press(59,'strict');f.tick(54);assert.deepEqual(f.commits,[]);f.tick(1);assert.deepEqual(f.commits,['Cmaj7']);
 f.release(59);f.tick(60);assert.deepEqual(f.commits,['Cmaj7']);f.clear();f.press(57,'strict','left');f.press(57,'strict','midi');f.press(60,'strict');f.press(64,'strict');f.release('left');f.tick(56);assert.equal(f.chord.label,'Am');
 f.clear();f.press(48,'strict');f.press(52,'strict');f.press(55,'strict');f.tick(15);f.release(55);f.tick(100);assert.equal(f.chord.label,'Am');
});
test('on-bass inversion and separated pedal bass use actual lowest pitch; explicit slash labels persist',()=>{
 assert.equal(detectChord([52,55,60],'onbass').label,'C/E');
 assert.equal(detectChord([55,60,64],'onbass').label,'C/G');
 assert.equal(detectChord([38,48,52,55],'onbass').label,'C/D');
 assert.equal(detectChord([52,60],'onbass'),null);
 assert.equal(detectChord([38,48,52,55],'onbass').bass,2);
 assert.equal(makeChord(0,'m7',10).label,'Cm7/B♭');
});
test('full keyboard requires deliberate new-note cluster and stable exact held set, not isolated melody or release',()=>{
 const f=fixture();f.press(60,'full');f.tick(120);f.press(64,'full');f.tick(120);f.press(67,'full');f.tick(100);assert.deepEqual(f.commits,[]);
 f.clear();f.press(60,'full');f.tick(30);f.press(64,'full');f.tick(30);f.press(67,'full');f.tick(64);assert.deepEqual(f.commits,[]);f.tick(1);assert.deepEqual(f.commits,['C']);
 f.press(62,'full');f.tick(100);f.release(62);f.tick(100);assert.deepEqual(f.commits,['C']);f.release(67);f.tick(100);assert.equal(f.chord.label,'C');
 f.clear();f.press(65,'full');f.press(69,'full');f.press(72,'full');f.press(71,'full');f.tick(100);assert.equal(f.chord.label,'C');
 f.clear();f.press(65,'full');f.press(69,'full');f.press(72,'full');f.tick(65);assert.equal(f.chord.label,'F');
});
test('chord-zone gating and mode persistence across old project, registrations, slash-bass loop and Keyboard Freeze',()=>{
 const d=defaultState();assert(chordEligible(48,d));assert(!chordEligible(60,d));assert(!chordEligible(48,{...d,splitEnabled:false}));assert(!chordEligible(48,{...d,acmp:false}));
 assert(chordEligible(72,{...d,fingering:'full',splitEnabled:false}));assert(!chordEligible(72,{...d,fingering:'full',acmp:false}));
 for(const [mode] of FINGERING_MODES){const p=emptyProject();p.settings.fingering=mode;p.settings.loop=[{root:0,type:'major',bass:4,steps:8}];p.registrations=[p.settings];const v=validateProject(p);assert.equal(v.settings.fingering,mode);assert.equal(v.registrations[0].fingering,mode);assert.equal(v.settings.loop[0].label,'C/E')}
 const old=emptyProject();delete old.settings.fingering;assert.equal(validateProject(old).settings.fingering,'fingered');
 const selected={...d,fingering:'strict'},frozen=registrationRecall(d,selected,{enabled:true,categories:['keyboard']});assert.equal(frozen.fingering,'fingered');assert.equal(registrationRecall(d,selected,{enabled:false,categories:[]}).fingering,'strict');
});
