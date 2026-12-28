import test from 'node:test';import assert from 'node:assert/strict';
import {staffPitch,chooseStaffClef,buildStaffMeasure,rhythmParts,staffClef,staffZoom} from '../src/staff-score.js';
import {meterBar,defaultMeters} from '../src/score.js';
import {newSong,sanitizeSong,writeMIDI,parseMIDI} from '../src/sequencer.js';
import {emptyProject,validateProject} from '../src/project.js';
const n=(id,note,tick,length,channel=0)=>({id,note,tick,length,velocity:80,channel,program:0});
const bar=(tick=0,meters=defaultMeters())=>meterBar(meters,tick);
test('actual treble and bass staff line, space, ledgers and deterministic spelling',()=>{
 assert.equal(staffPitch(64,'treble').position,0);assert.equal(staffPitch(65,'treble').position,1);assert.equal(staffPitch(67,'treble').position,2);assert.equal(staffPitch(77,'treble').position,8);
 assert.deepEqual(staffPitch(60,'treble').ledgers,[-2]);assert.deepEqual(staffPitch(84,'treble').ledgers,[10,12]);assert.equal(staffPitch(43,'bass').position,0);assert.equal(staffPitch(57,'bass').position,8);assert.deepEqual(staffPitch(60,'bass').ledgers,[10]);
 assert.equal(staffPitch(61,'treble').position,staffPitch(60,'treble').position);assert.equal(staffPitch(61,'treble').label,'C♯4');assert(!staffPitch(60,'treble').sharp);
 assert.equal(chooseStaffClef([n(1,43,0,480),n(2,48,480,480)]),'bass');assert.equal(chooseStaffClef([n(1,67,0,480),n(2,72,480,480)]),'treble');assert.equal(chooseStaffClef([],'bass'),'bass');assert.equal(staffClef('unknown'),'auto');assert.equal(staffZoom(99),100)
});
test('single-voice notes, equal-duration chords, dotted flags, natural cancellation and exact measure rest accounting',()=>{
 const notes=[n(1,61,0,480),n(2,60,480,240),n(3,64,720,360),n(4,67,720,360),n(5,69,1202,238)],original=structuredClone(notes),m=buildStaffMeasure(bar(),notes,'treble');
 assert.equal(m.reason,undefined);assert.equal(m.adjusted,1);assert.deepEqual(m.groups.map(g=>[g.tick,g.ticks,g.kind,g.dot,g.heads.length]),[[0,480,'quarter',false,1],[480,240,'eighth',false,1],[720,360,'eighth',true,2],[1200,240,'eighth',false,1]]);
 assert.equal(m.groups[0].heads[0].accidental,'♯');assert.equal(m.groups[1].heads[0].accidental,'♮');assert.equal(m.groups[2].flags,1);
 assert.equal(m.groups.reduce((s,g)=>s+g.ticks,0)+m.rests.reduce((s,r)=>s+r.ticks,0),1920);assert.deepEqual(notes,original);
 const empty=buildStaffMeasure(bar(0,[{tick:0,numerator:3,denominator:4}]),[],'bass');assert.deepEqual(empty.rests,[{tick:0,ticks:1440,kind:'whole',dot:false,flags:0,measure:true}]);
});
test('compound simple rhythms split into tied segments and cross-bar ties retain original event reference',()=>{
 const note=n(1,60,1440,960),a=buildStaffMeasure(bar(),[note],'treble'),b=buildStaffMeasure(bar(1920),[note],'treble');assert.equal(a.groups[0].ticks,480);assert.equal(a.groups[0].heads[0].tieOut,true);assert.equal(b.groups[0].heads[0].tieIn,true);assert.equal(b.groups[0].heads[0].tieOut,false);assert.equal(a.groups[0].heads[0].source,note);assert.equal(b.groups[0].heads[0].source,note);
 assert.deepEqual(rhythmParts(600).map(x=>x.ticks),[480,120]);const long=buildStaffMeasure(bar(),[n(2,60,0,600)],'treble');assert.deepEqual(long.groups.map(g=>[g.tick,g.ticks,g.heads[0].tieIn,g.heads[0].tieOut]),[[0,480,false,true],[480,120,true,false]]);
 assert.equal(rhythmParts(160),null)
});
test('unsupported rhythmic or pitch ambiguity fails closed per measure, never silently changes source',()=>{
 const cases=[[[n(1,60,160,240)],'Off-grid'],[[n(1,60,0,960),n(2,64,480,480)],'Overlapping'],[[n(1,60,0,480),n(2,64,0,960)],'Overlapping'],[[n(1,60,0,480),n(2,61,0,480)],'same-letter'],[[n(1,10,0,480)],'ledger'],[[n(1,36,0,480),n(2,77,0,480)],'ledger']];
 for(const [notes,reason] of cases){const m=buildStaffMeasure(bar(),notes,'treble');assert(m.reason.includes(reason),m.reason);assert.deepEqual(m.groups,[])}
 assert(buildStaffMeasure(bar(),[n(1,36,0,480,9)],'bass',{drums:true}).reason.includes('Percussion'));assert(buildStaffMeasure(bar(0,[{tick:0,numerator:3,denominator:32}]),[],'treble').reason.includes('meter'));assert(buildStaffMeasure(bar(),[],'treble',{hidden:true}).reason.includes('dense'));
});
test('score notation preferences default exact roll, round-trip project and never alter MIDI timing or cues',()=>{
 const s=newSong();assert.equal(s.scoreNotation,'roll');assert.equal(s.scoreClef,'auto');assert.equal(s.scoreZoom,100);s.events=[n(1,61,0,478),n(2,64,482,238)];s.cues=[{tick:0,type:'marker',channel:null,text:'Original cue'}];const bytes=writeMIDI(s),p=emptyProject();p.sequencer.song={...s,scoreMode:'score',scoreNotation:'staff',scoreClef:'bass',scoreZoom:125};const r=validateProject(JSON.parse(JSON.stringify(p)));assert.equal(r.sequencer.song.scoreNotation,'staff');assert.equal(r.sequencer.song.scoreClef,'bass');assert.equal(r.sequencer.song.scoreZoom,125);assert.deepEqual(writeMIDI(r.sequencer.song),bytes);const parsed=parseMIDI(bytes);assert.deepEqual(parsed.events.map(e=>[e.note,e.tick,e.length]),s.events.map(e=>[e.note,e.tick,e.length]));assert.deepEqual(parsed.cues,s.cues);const old={...s};delete old.scoreNotation;delete old.scoreClef;delete old.scoreZoom;assert.equal(sanitizeSong(old).scoreNotation,'roll')
});
test('SVG staff renderer supports ties over the visible bar boundary and exact original timing labels',async()=>{
 const {renderStaffGrid}=await import('../src/staff-ui.js'),s=newSong();s.events=[n(1,61,0,480),n(2,60,480,480),n(3,72,1440,960)];const x=renderStaffGrid(s,0,0);assert(x.html.includes('data-staff-tie-out="true"'));assert(x.html.includes('data-staff-tie-in="true"'));assert(x.html.includes('data-staff-accidental="♯"'));assert(x.html.includes('data-staff-accidental="♮"'));assert(x.html.includes('data-score-note-start="1440" data-score-note-length="960"'));assert.equal(x.start,0);assert.equal(x.end,3840);
});

test('dotted seconds stack heads on opposite stem sides, with distinct augmentation dots',async()=>{
 const {renderStaffGrid}=await import('../src/staff-ui.js'),s=newSong();s.events=[n(1,60,0,720),n(2,62,0,720)];const html=renderStaffGrid(s,0,0).html,heads=[...html.matchAll(/class="staff-head [^"]+" cx="([0-9.-]+)"/g)].map(x=>Number(x[1])),dots=[...html.matchAll(/class="staff-fill staff-dot" cx="[^"]+" cy="([0-9.-]+)"/g)].map(x=>Number(x[1]));assert.equal(heads.length,2);assert.equal(Math.abs(heads[0]-heads[1]),10);assert.equal(dots.length,2);assert.notEqual(dots[0],dots[1])
});
