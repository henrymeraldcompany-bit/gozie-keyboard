import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSong,parseMIDI,writeMIDI,sanitizeSong,songDuration,tempoTimeline,tickToSeconds,secondsToTick} from '../src/sequencer.js';
import {defaultMeters,normalizeMeters,normalizeCues,decodeCueText,meterBar,restSpans,scoreWindow,activeScoreCues,MAX_CUE_TEXT} from '../src/score.js';
import {renderScoreGrid,renderScorePanel} from '../src/score-ui.js';
import {emptyProject,validateProject} from '../src/project.js';
const cue=(tick,type,text,channel=null)=>({tick,type,text,channel});
function fixture(){
 const s=newSong('Original isolated notes');s.events=[{tick:0,length:240,note:60,channel:2,velocity:90,program:0},{tick:480,length:480,note:62,channel:2,velocity:80,program:0},{tick:120,length:720,note:72,channel:5,velocity:70,program:0}];
 s.tempos=[{tick:0,us:500000},{tick:480,us:1000000}];s.meters=[{tick:0,numerator:3,denominator:4,clocks:24,thirtyseconds:8},{tick:1440,numerator:5,denominator:8,clocks:12,thirtyseconds:8}];
 s.cues=[cue(0,'lyric','Original α',2),cue(240,'marker','Start here'),cue(600,'text','Note for rehearsal',2),cue(720,'lyric','Next cue',5),cue(960,'cue','Cue only',11),cue(2100,'lyric','End of exercise',2)];s.scoreChannel=2;s.scoreMode='score';return s;
}
test('SMF format 1 retains text, lyrics, marker/cue metadata, channel prefix, meters, tempo and notes',()=>{
 const a=fixture(),b=parseMIDI(writeMIDI(a),'Original fixture.mid');
 assert.deepEqual(b.cues,a.cues);assert.deepEqual(b.meters,a.meters);assert.deepEqual(b.tempos,a.tempos);
 assert.deepEqual(b.events.map(({id,...e})=>e),a.events.slice().sort((x,y)=>x.tick-y.tick));
 assert.equal(b.scoreChannel,2);assert.equal(b.cues.find(c=>c.text==='Cue only').channel,11);
 assert.equal(songDuration(b),2101,'trailing timed lyrics remain reachable in playback');
});
test('SMF format 0 infers text association from one note channel and preserves single-byte text',()=>{
 const data=[0,255,5,4,67,97,102,233,0,255,88,4,3,2,24,8,0,0x92,60,90,0x83,0x60,0x82,60,0,0,255,7,3,69,110,100,0,255,47,0];
 const midi=new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,0,0,0,data.length,...data]);
 const s=parseMIDI(midi);assert.deepEqual(s.cues,[cue(0,'lyric','Café',2),cue(480,'cue','End',2)]);assert.equal(s.meters[0].numerator,3);assert.equal(s.events[0].length,480);
 assert.equal(decodeCueText(new TextEncoder().encode('Original α\ncue')),'Original α\ncue');assert.equal(decodeCueText(Uint8Array.of(65,0,10,66)),'A\nB');
});
test('meter timeline splits mid-bar signature changes correctly without enumerating thousands of bars',()=>{
 const meters=normalizeMeters([{tick:0,numerator:3,denominator:4},{tick:1000,numerator:5,denominator:8}]);
 const a=meterBar(meters,999),b=meterBar(meters,1000),c=meterBar(meters,2199),d=meterBar(meters,2200);
 assert.deepEqual([a.number,a.start,a.end,a.beat],[1,0,1000,3]);assert.deepEqual([b.number,b.start,b.end,b.beat],[2,1000,2200,1]);assert.deepEqual([c.number,c.beat],[2,5]);assert.deepEqual([d.number,d.start],[3,2200]);
 assert.deepEqual(defaultMeters()[0],{tick:0,numerator:4,denominator:4,clocks:24,thirtyseconds:8});
});
test('score windows select exact pitch and time, show rests, crossing notes and bar boundaries',()=>{
 const a=fixture(),w=scoreWindow(a,2,0);assert.deepEqual(w.pitches,[62,60]);assert.deepEqual(w.notes.map(e=>e.note),[60,62]);assert.deepEqual(w.bars.map(b=>[b.number,b.start,b.end]),[[1,0,1440],[2,1440,2640]]);
 assert.deepEqual(w.rests,[{start:240,end:480},{start:960,end:2640}]);assert.deepEqual(restSpans([{tick:0,length:20},{tick:10,length:30},{tick:80,length:30}],0,100),[{start:40,end:80}]);
 const cross={...a,events:[{tick:1300,length:400,note:67,channel:2}]};const x=scoreWindow(cross,2,1440);assert.equal(x.notes[0].tick,1300);assert.equal(x.notes[0].length,400);assert.equal(x.start,1440);
 const out=renderScoreGrid(cross,2,1450,n=>'Note '+n);assert(out.html.includes('data-score-pitch="67"'));assert(out.html.includes('data-score-note-start="1300"'));assert(out.html.includes('data-score-note-length="400"'));assert(out.html.includes('continued'));assert(out.html.includes('data-tick="1450"'));
});
test('active text cues are channel-aware, merged at equal timestamps, and safe text markup is escaped',()=>{
 const a=fixture();a.cues=normalizeCues([...a.cues,cue(0,'lyric','<b>literal</b>',2),cue(240,'cue','Also here')]);
 assert.deepEqual(activeScoreCues(a.cues,2,0),{lyric:'Original α / <b>literal</b>',cue:''});
 assert.deepEqual(activeScoreCues(a.cues,2,240),{lyric:'Original α / <b>literal</b>',cue:'Start here / Also here'});
 assert.equal(activeScoreCues(a.cues,2,720).lyric,'Original α / <b>literal</b>');assert.equal(activeScoreCues(a.cues,5,720).lyric,'Next cue');
 const html=renderScorePanel(a,2,0,-1,n=>'N'+n);assert(!html.includes('<b>literal</b>'));assert(html.includes('&lt;b&gt;literal&lt;/b&gt;'));
});
test('project/sequence serialization preserves score channel, mode, cues and meter without changing tempo schedule',()=>{
 const a=fixture(),p=emptyProject();p.sequencer.song=a;p.sequencer.library=[a];const validated=validateProject(p),r=validateProject(JSON.parse(JSON.stringify(validated)));
 assert.deepEqual(r,validated);assert.equal(r.sequencer.song.scoreChannel,2);assert.equal(r.sequencer.song.scoreMode,'score');assert.deepEqual(r.sequencer.library[0].cues,a.cues);assert.deepEqual(r.sequencer.song.meters,a.meters);
 const t=tempoTimeline(r.sequencer.song.tempos);assert.equal(tickToSeconds(720,t),1);assert.equal(secondsToTick(1,t),720);
 const old={...a};delete old.cues;delete old.meters;delete old.scoreChannel;delete old.scoreMode;const migrated=sanitizeSong(old);assert.deepEqual(migrated.cues,[]);assert.deepEqual(migrated.meters,defaultMeters());assert.equal(migrated.scoreChannel,0);assert.equal(migrated.scoreMode,'editor');
});
test('malformed signature/cue metadata is rejected, not silently converted or imported',()=>{
 for(const x of [[{tick:0,numerator:0,denominator:4}],[{tick:0,numerator:3,denominator:3}],null])assert.throws(()=>normalizeMeters(x),/Invalid/);
 for(const x of [[cue(-1,'lyric','bad')],[cue(0,'unknown','bad')],[cue(0,'lyric','x'.repeat(MAX_CUE_TEXT+1))],[cue(0,'lyric','bad',16)],null])assert.throws(()=>normalizeCues(x),/Invalid/);
 assert.throws(()=>sanitizeSong({...fixture(),cues:[cue(0,'bad','x')]}),/Invalid/);
});
