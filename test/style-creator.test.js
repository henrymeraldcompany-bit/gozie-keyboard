import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,makeChord,patternEvents} from '../src/music.js';
import {STYLE_TRACKS,STYLE_SECTIONS,sectionGrid,sectionKey,sectionTransport,sectionIsCustom,factoryPatternEvents,normalizeCustomStyles,toggleStyleStep,copyStyleSection,clearStyleSection,resetStyleSection,resetWholeStyle} from '../src/style-creator.js';
import {emptyProject,validateProject} from '../src/project.js';
const C=makeChord(0),G=makeChord(7),s=STYLES[0];
const eventTrack=e=>e.part===4?({36:'kick',38:'snare',42:'hat',49:'crash'}[e.n]):({5:'bass',6:'chord',7:'pad',8:'phrase'}[e.part]);
function bar(style,key,custom={},variation=0,chord=C){
 const {section,variation:v,bar}=sectionTransport(key,variation);
 return Array.from({length:style.beats*4},(_,i)=>patternEvents(style,i,v,chord,section,custom,bar));
}
test('18 editable section bars and eight tracks map precisely onto actual transport',()=>{
 assert.equal(STYLE_SECTIONS.length,18);assert.equal(new Set(STYLE_SECTIONS.map(x=>x[0])).size,18);assert.equal(STYLE_TRACKS.length,8);
 for(const style of STYLES)for(const [key] of STYLE_SECTIONS)for(let v=0;v<4;v++){
  const t=sectionTransport(key,v);assert.equal(sectionKey(t.section,t.variation,t.bar),key);
  const grid=sectionGrid(style,key,v),events=bar(style,key,{},v);
  for(const track of STYLE_TRACKS)assert.deepEqual(grid[track],events.flatMap((a,i)=>a.some(e=>eventTrack(e)===track)?[i]:[]),[style.name,key,track].join(' '));
 }
});
test('legacy global patterns retain identical performance in each variation, intro, fill and ending',()=>{
 const legacy={kick:[1,9],snare:[],hat:[0,4,8],bass:[2],chord:[3,11]};
 const migrated=normalizeCustomStyles({0:legacy},STYLES);
 assert.deepEqual(migrated,{0:{base:legacy,sections:{}}});
 for(let v=0;v<4;v++)for(const [key] of STYLE_SECTIONS){
  const t=sectionTransport(key,v);
  for(let i=0;i<s.beats*4;i++){
   assert.deepEqual(patternEvents(s,i,t.variation,C,t.section,migrated[0],t.bar),factoryPatternEvents(s,i,t.variation,C,t.section,legacy,t.bar));
  }
 }
 assert.deepEqual(normalizeCustomStyles({8:{kick:[15,0,0]}},STYLES)[8].base.kick,[0]);
});
test('Main A-D and both bars of multi-bar transitions are independent; explicit silence overrides factory fills',()=>{
 let custom={};for(const key of ['main0','main1','main2','main3','fill','break','intro3a','intro3b','ending3a','ending3b'])custom=clearStyleSection(custom,s,key);
 for(const key of ['main0','main1','main2','main3','fill','break','intro3a','intro3b','ending3a','ending3b'])assert(bar(s,key,custom[0]).flat().length===0,key);
 custom=toggleStyleStep(custom,s,'main0','kick',0);
 custom=toggleStyleStep(custom,s,'main1','snare',4);
 custom=toggleStyleStep(custom,s,'main2','hat',8);
 custom=toggleStyleStep(custom,s,'main3','crash',12);
 custom=toggleStyleStep(custom,s,'intro3b','kick',2);
 custom=toggleStyleStep(custom,s,'ending3b','crash',15);
 for(const [key,track,step] of [['main0','kick',0],['main1','snare',4],['main2','hat',8],['main3','crash',12],['intro3b','kick',2],['ending3b','crash',15]]){
  const events=bar(s,key,custom[0]);assert.equal(events.flat().length,1);assert.equal(eventTrack(events[step][0]),track);assert.deepEqual(sectionGrid(s,key,0,custom[0])[track],[step]);
 }
 assert.equal(bar(s,'intro3a',custom[0]).flat().length,0);assert.equal(bar(s,'ending3a',custom[0]).flat().length,0);
});
test('edited melodic tracks follow active chords and drop out with accompaniment disabled',()=>{
 let custom=clearStyleSection({},s,'intro1');
 for(const track of ['kick','bass','chord','pad','phrase'])custom=toggleStyleStep(custom,s,'intro1',track,0);
 const c=bar(s,'intro1',custom[0],0,C)[0],g=bar(s,'intro1',custom[0],0,G)[0],off=bar(s,'intro1',custom[0],0,null)[0];
 assert(c.length>=9);assert.equal(off.length,1);assert.equal(eventTrack(off[0]),'kick');
 assert.equal(g.find(e=>e.part===5).n-c.find(e=>e.part===5).n,7);
 assert.deepEqual(c.filter(e=>e.part>4).map(e=>e.n+7),g.filter(e=>e.part>4).map(e=>e.n));
});
test('copy snapshots every track, edit and reset restore only the chosen section',()=>{
 const raw=normalizeCustomStyles({0:{kick:[2],hat:[1]}},STYLES);
 let custom=copyStyleSection(raw,s,'main0','main2');
 assert.deepEqual(sectionGrid(s,'main2',0,custom[0]),sectionGrid(s,'main0',0,custom[0]));
 custom=toggleStyleStep(custom,s,'main2','kick',2);
 assert.deepEqual(sectionGrid(s,'main0',0,custom[0]).kick,[2]);assert.deepEqual(sectionGrid(s,'main2',0,custom[0]).kick,[]);
 assert(sectionIsCustom(custom[0],'main2'));
 const reset=resetStyleSection(custom,s,'main2');assert(!sectionIsCustom(reset[0],'main2'));assert.deepEqual(reset,raw);
 assert.deepEqual(resetWholeStyle(reset,s),{});
});
test('invalid new section keys, steps, styles and tracks rejected; 3/4 honors its bar boundary',()=>{
 for(const v of [{99:{}},{0:{sections:{fake:{kick:[0]}}}},{0:{sections:{main0:{bogus:[]}}}},{8:{sections:{main1:{kick:[12]}}}},{0:{sections:{main0:{kick:[-1]}}}},{0:{base:{kick:'1'}}}])assert.throws(()=>normalizeCustomStyles(v,STYLES),/Invalid/);
 assert.throws(()=>toggleStyleStep({},STYLES[8],'main0','kick',12),/Invalid/);
 assert.throws(()=>clearStyleSection({},s,'anything'),/Invalid/);
});
test('section patterns persist separately in project, registration, playlist and migrate omitted V1 patterns',()=>{
 const p=emptyProject();p.settings.custom=toggleStyleStep(clearStyleSection({},s,'main3'),s,'main3','crash',2);p.registrations=[p.settings];p.playlist=[{name:'Style',setup:p.settings}];
 const next=validateProject(JSON.parse(JSON.stringify(p)));
 for(const a of [next.settings,next.registrations[0],next.playlist[0].setup])assert.deepEqual(a.custom,p.settings.custom);
 const old={...p.settings};delete old.custom;
 assert.deepEqual(validateProject({version:1,settings:old},next).settings.custom,p.settings.custom);
 const legacy=validateProject({...p,settings:{...p.settings,custom:{8:{kick:[0,15]}}}});
 assert.deepEqual(legacy.settings.custom[8],{base:{kick:[0]},sections:{}});
});
