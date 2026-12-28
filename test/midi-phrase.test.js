import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readPhraseMIDI,previewStylePhrase,previewPadPhrase} from '../src/midi-phrase.js';
import {newSong,writeMIDI,parseMIDI} from '../src/sequencer.js';
import {vlq,STYLES,makeChord,patternEvents,defaultState} from '../src/music.js';
import {clearStyleSection,toggleStyleStep,resizeStylePhrase,setStyleNoteTrack,replaceStyleNoteBars,styleNoteTrack,sectionGrid} from '../src/style-creator.js';
import {normalizePads,defaultPads,padPitch} from '../src/pads.js';
import {snapshotUserStyle,styleFile,parseStyleFile} from '../src/user-styles.js';
import {emptyProject,validateProject} from '../src/project.js';
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],chunk=d=>[77,84,114,107,...u32(d.length),...d],smf=(tracks,ppq=960)=>new Uint8Array([77,84,104,100,0,0,0,6,0,tracks.length>1?1:0,0,tracks.length,ppq>>8,ppq&255,...tracks.flatMap(chunk)]);
const note=(delta,n,vel,len,ch=2)=>[...vlq(delta),0x90|ch,n,vel,...vlq(len),0x80|ch,n,0],eot=[0,255,47,0];
const fromEvents=(events,ppq=480)=>({name:'Fixture',ppq,orphanOff:0,groups:[{id:'1:2',track:1,channel:2,name:'Original',events}]});
const E=(tick,n,length=120,velocity=90)=>({tick,note:n,length,velocity});
const fixture=()=>fromEvents([E(0,38,480,100),E(630,41,150,90),E(1200,42,420,75),E(1440,45,600,110),E(1920,38,240,80)]);
const opts={groupId:'1:2',bars:2,beats:3,track:'bass',mode:'mixed',root:2,quality:'minor'};
test('phrase SMF retains original track/channel and exact high-resolution tick metadata, normal sequencer unchanged',()=>{
 const bytes=smf([[...note(120,60,95,333),...eot],[...note(0,64,80,100),...eot]],960),source=readPhraseMIDI(bytes,'Two original note tracks.mid');
 assert.equal(source.ppq,960);assert.deepEqual(source.groups.map(g=>[g.id,g.events.length]),[['0:2',1],['1:2',1]]);
 assert.deepEqual(source.groups[0].events[0],{tick:120,length:333,note:60,velocity:95});const p=previewStylePhrase(source,{groupId:'0:2',track:'chord',mode:'fixed'});
 assert(p.canApply);assert.equal(p.byBar[0][0].step,1);assert.equal(p.byBar[0][0].length,333/960);assert.equal(p.maxShift,.125);assert.equal(p.byBar[0][0].velocity,95);
 assert(!Object.hasOwn(parseMIDI(bytes).events[0],'sourceTrack'));assert(!Object.hasOwn(parseMIDI(bytes),'sourcePPQ'));
});
test('strict phrase parser never invents missing note-off or empty note sequence',()=>{
 const incomplete=smf([[0,0x90,60,100,...eot]]);
 assert.throws(()=>readPhraseMIDI(incomplete),/unclosed notes/);assert.equal(parseMIDI(incomplete).events.length,1,'legacy sequencer behavior unchanged');
 assert.throws(()=>readPhraseMIDI(smf([eot])),/No complete/);
 const orphan=readPhraseMIDI(smf([[0,0x80,55,0,...note(0,60,100,120,0),...eot]]));assert.equal(orphan.orphanOff,1);
});
test('fixed and exact source chord-degree mapping preserve pitches; explicit fallback does not transpose non-chord notes',()=>{
 const source=fixture(),strict=previewStylePhrase(source,{...opts,mode:'degree'});assert(!strict.canApply);assert.equal(strict.nonChord,1);assert.equal(strict.errors.length,1);
 const p=previewStylePhrase(source,opts);assert(p.canApply);assert.equal(p.fixedFallback,1);assert.equal(p.quantized,1);assert.equal(p.maxShift,.0625);
 assert.deepEqual(p.byBar.map(b=>b.map(n=>[n.step,n.mode,n.value,n.octave,n.velocity,n.length])),[[[0,'degree',0,0,100,1],[5,'degree',1,0,90,.3125],[10,'fixed',42,0,75,.875]],[[0,'degree',2,0,110,1.25],[4,'degree',0,0,80,.5]]]);
 const fixed=previewStylePhrase(source,{...opts,mode:'fixed'});assert(fixed.canApply);assert.deepEqual(fixed.byBar.flat().map(n=>n.value),[38,41,42,45,38]);
 const extreme=fromEvents([E(0,0),E(120,127)]);assert(!previewStylePhrase(extreme,{...opts,mode:'degree'}).canApply);assert(previewStylePhrase(extreme,opts).canApply);
});
test('selection excludes partial starts, reports collisions, end quantization, duration and note limits without silently clipping',()=>{
 const src=fromEvents([E(0,60,600),E(480,62),E(2400,64)]),crop=previewStylePhrase(src,{groupId:'1:2',startBeat:1,bars:1,beats:3});
 assert(crop.canApply);assert.equal(crop.selected,1);assert.equal(crop.excluded,2);assert.equal(crop.crossStart,1);assert.equal(crop.byBar[0][0].step,0);
 const conflict=previewStylePhrase(fromEvents([E(0,60),E(10,60),E(1910,62),E(240,64,1),E(360,65,9000)]),{groupId:'1:2',bars:1,beats:4});
 assert(!conflict.canApply);assert.equal(conflict.errors.length,4);assert(conflict.errors.some(e=>/Duplicate/.test(e.message)));assert(conflict.errors.some(e=>/outside the selected/.test(e.message)));assert.equal(conflict.errors.filter(e=>/Duration/.test(e.message)).length,2);
 const dense=previewStylePhrase(fromEvents(Array.from({length:65},(_,i)=>E(0,i))),{groupId:'1:2',bars:1,beats:4});assert(!dense.canApply);assert.equal(dense.byBar[0].length,64);assert(dense.errors.some(e=>/64/.test(e.message)));
 const empty=previewStylePhrase(src,{groupId:'1:2',startBeat:20});assert(!empty.canApply);
});
test('atomic 2-bar note replacement retains unrelated trigger/note tracks and portable project, actual chord-dependent schedule',()=>{
 const style=STYLES[12],p=previewStylePhrase(fixture(),opts);let custom=resizeStylePhrase({},style,'main0',2);custom=clearStyleSection(custom,style,'main0');custom=clearStyleSection(custom,style,'main0@2');custom=toggleStyleStep(custom,style,'main0','snare',4);custom=setStyleNoteTrack(custom,style,'main0','chord',[{step:7,mode:'fixed',value:60,octave:0,velocity:80,length:.5}]);const before=JSON.stringify(custom),next=replaceStyleNoteBars(custom,style,['main0','main0@2'],'bass',p.byBar);
 assert.equal(JSON.stringify(custom),before);assert.deepEqual(sectionGrid(style,'main0',0,next[12]).snare,[4]);assert.deepEqual(styleNoteTrack(next[12],'main0','chord'),styleNoteTrack(custom[12],'main0','chord'));
 assert.deepEqual(patternEvents(style,0,0,makeChord(2,'minor'),'main',next[12],0).filter(e=>e.part===5).map(e=>e.n),[38]);assert.deepEqual(patternEvents(style,0,0,makeChord(7),'main',next[12],1).filter(e=>e.part===5).map(e=>e.n),[50]);assert.deepEqual(patternEvents(style,10,0,makeChord(7),'main',next[12],0).filter(e=>e.part===5).map(e=>e.n),[42]);
 const state={...defaultState(),style:12,tempo:118,custom:next},saved=snapshotUserStyle(state,STYLES,'fixture','Original phrase'),portable=parseStyleFile(styleFile(saved,STYLES),STYLES);assert.deepEqual(portable.custom.noteSections,next[12].noteSections);
 const project=emptyProject();project.settings={...state,patchBank:[]};project.registrations=[project.settings];assert.deepEqual(validateProject(project).registrations[0].custom[12].noteSections,next[12].noteSections);
 assert.throws(()=>replaceStyleNoteBars(custom,style,['main0','main0@3'],'bass',p.byBar),/target style bar/);assert.equal(JSON.stringify(custom),before);
});
test('pad import exact fixed/chord/drum note mapping and disclosed integer duration quantization',()=>{
 const src=fixture(),fixed=previewPadPhrase(src,{groupId:'1:2',length:24,mode:'fixed'});assert(fixed.canApply);assert.equal(fixed.durationQuantized,2);assert.equal(fixed.maxDurationShift,.125);assert.deepEqual(fixed.events.map(e=>[e.step,e.value,e.length,e.velocity]),[[0,38,4,100],[5,41,1,90],[10,42,4,75],[12,45,5,110],[16,38,2,80]]);
 assert(!previewPadPhrase(src,{groupId:'1:2',length:24,mode:'chord',root:2,quality:'minor'}).canApply);
 const chord=previewPadPhrase(fromEvents([E(0,62),E(120,65),E(240,69)]),{groupId:'1:2',mode:'chord',root:2,quality:'minor'});assert(chord.canApply);assert.deepEqual(chord.events.map(e=>padPitch('chord',e.value,makeChord(2,'minor'))),[62,65,69]);
 const drumSrc=fromEvents([E(0,36),E(120,42)]);drumSrc.groups[0].channel=9;assert(!previewStylePhrase(drumSrc,{groupId:'1:2'}).canApply);assert(!previewPadPhrase(drumSrc,{groupId:'1:2',mode:'fixed'}).canApply);assert(previewPadPhrase(drumSrc,{groupId:'1:2',mode:'drum'}).canApply);
 const pads=defaultPads();pads.banks[0][0]={...pads.banks[0][0],mode:'fixed',length:24,events:fixed.events};assert.deepEqual(normalizePads(pads).banks[0][0].events,fixed.events);
 assert(!previewPadPhrase(fromEvents([E(0,60,1)]),{groupId:'1:2'}).canApply);
});
test('final multi-bar note budget is checked atomically, not transiently; over-budget leaves original unchanged',()=>{
 const style=STYLES[0],notes=Array.from({length:64},(_,i)=>({step:0,mode:'fixed',value:i,octave:0,velocity:90,length:.25})),trackSet=()=>({bass:notes,chord:notes,pad:notes,phrase:notes});
 const custom={0:{base:{},sections:{},lengths:{main0:2},noteSections:{main0:{chord:notes,pad:notes,phrase:notes},'main0@2':trackSet(),main1:trackSet(),main2:trackSet(),main3:{bass:notes}}}},before=JSON.stringify(custom);
 const next=replaceStyleNoteBars(custom,style,['main0','main0@2'],'bass',[notes,[]]);assert.equal(styleNoteTrack(next[0],'main0','bass').length,64);assert.deepEqual(styleNoteTrack(next[0],'main0@2','bass'),[]);
 assert.throws(()=>replaceStyleNoteBars(custom,style,['main0','main0@2'],'bass',[notes,notes]),/1,024/);assert.equal(JSON.stringify(custom),before);
});
