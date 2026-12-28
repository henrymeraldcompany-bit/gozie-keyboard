import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,defaultState,makeChord,patternEvents} from '../src/music.js';
import {STYLE_TRACKS,phraseBars,phraseBarKey,sectionKey,sectionGrid,styleBarChoices,resizeStylePhrase,normalizeCustomStyles,clearStyleSection,toggleStyleStep,copyStyleSection,resetStyleSection,factoryPatternEvents} from '../src/style-creator.js';
import {snapshotUserStyle,recallUserStyle,styleFile,parseStyleFile,resizeUserStyle} from '../src/user-styles.js';
import {emptyProject,validateProject} from '../src/project.js';
const s=STYLES[12],C=makeChord(0),G=makeChord(7);
function events(style,custom,section,variation,bar,chord=C){return Array.from({length:style.beats*4},(_,i)=>patternEvents(style,i,variation,chord,section,custom,bar)).flatMap((e,i)=>e.map(x=>({...x,step:i})))}
test('Main A cycles distinct eight-track bars without changing old Main B or factory bar 1',()=>{
 let x=resizeStylePhrase({},s,'main0',2);assert.equal(phraseBars('main0',x[12]),2);assert.equal(phraseBars('main1',x[12]),1);assert.deepEqual(sectionGrid(s,'main0',0,x[12]),sectionGrid(s,'main0',0,{}));
 x=toggleStyleStep(clearStyleSection(x,s,'main0'),s,'main0','kick',0);x=toggleStyleStep(clearStyleSection(x,s,'main0@2'),s,'main0@2','snare',4);
 assert.deepEqual([0,1,2,3].map(b=>sectionKey('main',0,b,x[12])),['main0','main0@2','main0','main0@2']);
 assert.deepEqual([0,1,2,3].map(b=>events(s,x[12],'main',0,b).map(e=>[e.n,e.step])),[[[36,0]],[[38,4]],[[36,0]],[[38,4]]]);
 assert.deepEqual(events(s,x[12],'main',1,0),events(s,{},'main',1,0));
 x=copyStyleSection(x,s,'main0@2','main0',0);assert.deepEqual(sectionGrid(s,'main0',0,x[12]),sectionGrid(s,'main0@2',0,x[12]));
 const shrink=resizeStylePhrase(x,s,'main0',1);assert.equal(phraseBars('main0',shrink[12]),1);assert(!Object.hasOwn(shrink[12].sections,'main0@2'));assert.deepEqual(shrink[12].sections.main0.snare,[4]);assert.equal(phraseBars('main0',x[12]),2)
});
test('long intro and ending retain independent phrases; only final ending bar uses finale',()=>{
 let x=resizeStylePhrase({},s,'intro3a',4);assert.equal(phraseBarKey('intro3a',0),'intro3a');assert.equal(phraseBarKey('intro3a',1),'intro3b');assert.equal(phraseBarKey('intro3a',2),'intro3@3');
 x=resizeStylePhrase(x,s,'ending2',3);
 for(let i=0;i<3;i++){const key=phraseBarKey('ending2',i);x=toggleStyleStep(clearStyleSection(x,s,key),s,key,['kick','snare','crash'][i],i)}
 assert.deepEqual([0,1,2].map(b=>events(s,x[12],'ending2',0,b).map(e=>e.n)),[[36],[38],[49]]);
 const factoryEnd=resizeStylePhrase({},s,'ending1',3)[12];assert(events(s,factoryEnd,'ending1',0,0).some(e=>e.step>0));assert(events(s,factoryEnd,'ending1',0,2).every(e=>e.step===0));
 assert.deepEqual(events(s,{},'ending3',0,1),events(s,resizeStylePhrase({},s,'ending3a',2)[12], 'ending3',0,1));
 assert.equal(phraseBars('fill',x[12]),1);assert.equal(phraseBars('break',x[12]),1);
});
test('meter, migration, validation and portable/project exact multi-bar snapshots',()=>{
 let x=resizeStylePhrase({},STYLES[0],'main2',4);x=toggleStyleStep(clearStyleSection(x,STYLES[0],'main2@4'),STYLES[0],'main2@4','bass',15);
 const p=emptyProject();p.settings.custom=x;p.registrations=[p.settings];p.playlist=[{name:'Multi',setup:p.settings}];const out=validateProject(JSON.parse(JSON.stringify(p)));
 for(const y of [out.settings,out.registrations[0],out.playlist[0].setup])assert.deepEqual(y.custom,x);
 const user=snapshotUserStyle(p.settings,STYLES,'multi','Original phrase'),file=styleFile(user,STYLES);assert.deepEqual(parseStyleFile(file,STYLES),user);assert.equal(user.custom.lengths.main2,4);assert.equal(recallUserStyle(p.settings,user,STYLES).userStyle.custom.lengths.main2,4);
 const shrunk=resizeUserStyle(user,3,STYLES);assert.equal(shrunk.custom.lengths.main2,4);assert.deepEqual(shrunk.custom.sections['main2@4'].bass,[]);
 for(const entry of [{lengths:{fill:2},base:{},sections:{}},{lengths:{main0:5},base:{},sections:{}},{lengths:{intro3:1},base:{},sections:{}},{base:{},sections:{'main0@2':{kick:[]}}},{lengths:{main0:2},base:{},sections:{'main0@3':{kick:[]}}}])assert.throws(()=>normalizeCustomStyles({0:entry},STYLES),/Invalid/);
 assert.throws(()=>clearStyleSection({},s,'main0@2'),/Invalid/);assert.throws(()=>resetStyleSection({},s,'intro3@3'),/Invalid/);
 const old=normalizeCustomStyles({0:{base:{kick:[2]},sections:{main0:{snare:[]},intro3b:{kick:[1]}}}},STYLES);assert.deepEqual(old,{0:{base:{kick:[2]},sections:{main0:{snare:[]},intro3b:{kick:[1]}}}});assert.equal(styleBarChoices(old[0]).length,18)
});
test('additional bars retain chord-following on edited melodic tracks',()=>{
 let x=resizeStylePhrase({},s,'main0',2);x=toggleStyleStep(clearStyleSection(x,s,'main0@2'),s,'main0@2','chord',2);
 const a=events(s,x[12],'main',0,1,C),b=events(s,x[12],'main',0,1,G);assert.equal(a.length,3);assert.deepEqual(a.map(e=>e.n+7),b.map(e=>e.n));assert.equal(events(s,x[12],'main',0,1,null).length,0);
});
