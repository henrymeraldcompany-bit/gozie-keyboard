import test from 'node:test';
import assert from 'node:assert/strict';
import {songMarkers,markerPosition,markerSection,activeScoreCues,normalizeCues,MAX_CUE_TEXT} from '../src/score.js';
import {newSong,writeMIDI,parseMIDI,tempoTimeline,tickToSeconds,songDuration} from '../src/sequencer.js';
import {emptyProject,validateProject} from '../src/project.js';
test('markers group simultaneous visible destinations and stay independent of lyric/text/cue',()=>{
 const cues=normalizeCues([{tick:0,type:'marker',text:'Global',channel:null},{tick:480,type:'marker',text:'First α',channel:2},{tick:480,type:'marker',text:'第二',channel:null},{tick:480,type:'marker',text:'Other',channel:5},{tick:720,type:'lyric',text:'Line 🟢',channel:2},{tick:730,type:'cue',text:'Text cue',channel:2},{tick:960,type:'marker',text:'End',channel:2}]);
 const m=songMarkers(cues,2);assert.deepEqual(m,[{tick:0,text:'Global'},{tick:480,text:'First α / 第二'},{tick:960,text:'End'}]);
 assert.deepEqual(markerPosition(m,730),{current:m[1],previous:m[1],next:m[2]});assert.deepEqual(markerPosition(m,480),{current:m[1],previous:m[0],next:m[2]});assert.deepEqual(markerPosition(m,0),{current:m[0],previous:null,next:m[1]});assert.equal(activeScoreCues(cues,2,730).lyric,'Line 🟢');assert.equal(activeScoreCues(cues,2,730).cue,'Text cue');
 assert.deepEqual(markerSection(m,480,2000),{start:480,end:960});assert.deepEqual(markerSection(m,960,2000),{start:960,end:2000});assert.equal(markerSection(m,999,2000),null);assert.equal(markerSection(m,960,960),null);
 assert.equal(songMarkers(cues,5)[1].text,'第二 / Other');
});
test('Unicode marker/lyric metadata and tempo-dependent section timing round trip unchanged',()=>{
 const s=newSong('Synthetic cues');s.tempos=[{tick:0,us:500000},{tick:720,us:1000000}];s.events=[{id:1,tick:480,length:60,note:60,channel:2,velocity:90,program:0}];s.cues=[{tick:480,type:'marker',text:'Départ 🟢',channel:null},{tick:720,type:'lyric',text:'線 Test',channel:2},{tick:960,type:'marker',text:'終',channel:null}];const back=parseMIDI(writeMIDI(s));assert.deepEqual(back.cues,s.cues);assert.deepEqual(back.tempos,s.tempos);assert.deepEqual(back.events,s.events);
 const m=songMarkers(back.cues,2),b=markerSection(m,480,songDuration(back)),t=tempoTimeline(back.tempos);assert.equal(tickToSeconds(b.end,t)-tickToSeconds(b.start,t),.75);
 const p=emptyProject();p.sequencer.song=s;assert.deepEqual(validateProject(JSON.parse(JSON.stringify(p))).sequencer.song.cues,s.cues);assert.throws(()=>normalizeCues([{tick:0,type:'lyric',channel:null,text:'a'.repeat(MAX_CUE_TEXT+1)}]));
});
