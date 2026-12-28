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
 for(const entry of [{lengths:{fill:2},base:{},sections:{}},{lengths:{main0:9},base:{},sections:{}},{lengths:{intro3:1},base:{},sections:{}},{base:{},sections:{'main0@2':{kick:[]}}},{lengths:{main0:2},base:{},sections:{'main0@3':{kick:[]}}}])assert.throws(()=>normalizeCustomStyles({0:entry},STYLES),/Invalid/);
 assert.throws(()=>clearStyleSection({},s,'main0@2'),/Invalid/);assert.throws(()=>resetStyleSection({},s,'intro3@3'),/Invalid/);
 const old=normalizeCustomStyles({0:{base:{kick:[2]},sections:{main0:{snare:[]},intro3b:{kick:[1]}}}},STYLES);assert.deepEqual(old,{0:{base:{kick:[2]},sections:{main0:{snare:[]},intro3b:{kick:[1]}}}});assert.equal(styleBarChoices(old[0]).length,18)
});
test('additional bars retain chord-following on edited melodic tracks',()=>{
 let x=resizeStylePhrase({},s,'main0',2);x=toggleStyleStep(clearStyleSection(x,s,'main0@2'),s,'main0@2','chord',2);
 const a=events(s,x[12],'main',0,1,C),b=events(s,x[12],'main',0,1,G);assert.equal(a.length,3);assert.deepEqual(a.map(e=>e.n+7),b.map(e=>e.n));assert.equal(events(s,x[12],'main',0,1,null).length,0);
});
test('eight bars across every extendable phrase retain canonical layers, exact max budget and bounded portable snapshots',async()=>{
 const {setStyleAudioMapping,setStyleNoteTrack,styleAudioMapping,styleNoteTrack,replaceStyleNoteBars}=await import('../src/style-creator.js');
 const {assignAudioStyle}=await import('../src/audio-style.js');
 const {defaultSampleMapping,encodeSamplePCM}=await import('../src/sample-instruments.js');
 const {previewStylePhrase}=await import('../src/midi-phrase.js');
 const st=STYLES[0],asset={id:'unit',name:'Original pulse',rate:8000,frames:16000,pcm:encodeSamplePCM(new Uint8Array(32000)),mapping:defaultSampleMapping('unit')},mapping=assignAudioStyle(asset,4,.5,4);
 let custom={};const groups=['main0','main1','main2','main3','intro1','intro2','intro3a','ending1','ending2','ending3a'];
 for(const key of groups)custom=resizeStylePhrase(custom,st,key,8);
 const choices=styleBarChoices(custom[0]);assert.equal(choices.length,86);
 for(const [key] of choices){custom=clearStyleSection(custom,st,key);custom=setStyleAudioMapping(custom,st,key,mapping)}
 const notes=Array.from({length:64},(_,i)=>({step:Math.floor(i/4),mode:'fixed',value:48+i%4,octave:0,velocity:80,length:.25}));
 const keys=Array.from({length:8},(_,i)=>phraseBarKey('main0',i));
 for(const track of ['bass','chord'])custom=replaceStyleNoteBars(custom,st,keys,track,keys.map(()=>notes));
 assert.throws(()=>setStyleNoteTrack(custom,st,'main1','bass',[notes[0]]),/1,024/);
 const p=emptyProject();p.settings={...defaultState(),custom,style:0,sampleBank:[asset]};const named=snapshotUserStyle(p.settings,STYLES,'eight','Eight bars');p.userStyles=[named];p.registrations=[p.settings];p.playlist=[{name:'Eight bars',setup:p.settings}];
 const file=styleFile(named,STYLES),serialized=JSON.stringify(file);assert(serialized.length<500000);assert(!serialized.includes('"pcm"'));assert.deepEqual(parseStyleFile(JSON.parse(serialized),STYLES),named);
 const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(restored.settings.custom,custom);assert.deepEqual(restored.registrations[0].custom,custom);assert.deepEqual(restored.userStyles[0],named);assert.deepEqual(restored.playlist[0].setup.custom,custom);
 assert.deepEqual(Array.from({length:9},(_,i)=>sectionKey('main',0,i,custom[0])),[...keys,keys[0]]);
 assert.equal(sectionKey('ending3',0,7,custom[0]),'ending3@8');
 assert.equal(styleAudioMapping(custom[0],'main0@8').fingerprint,mapping.fingerprint);
 const shrunk=resizeStylePhrase(custom,st,'main0',7);assert.equal(shrunk[0].sections['main0@8'],undefined);assert.equal(styleNoteTrack(shrunk[0],'main0@8','bass'),null);assert.equal(styleAudioMapping(shrunk[0],'main0@8'),null);assert.deepEqual(shrunk[0].sections['main0@7'],custom[0].sections['main0@7']);assert.equal(phraseBars('main0',custom[0]),8);
 const source={ppq:480,groups:[{id:'0:0',channel:0,events:Array.from({length:8},(_,i)=>({tick:i*1920,length:480,note:60+i,velocity:80}))}]};
 const plan=previewStylePhrase(source,{groupId:'0:0',bars:8,beats:4,track:'bass'});assert(plan.canApply);assert.deepEqual(plan.byBar.map(x=>x[0].value),[60,61,62,63,64,65,66,67]);assert.throws(()=>previewStylePhrase(source,{groupId:'0:0',bars:9,beats:4}),/Invalid/);
 for(const key of ['main0@09','main0@9','intro3@2','fill@2','main0@1'])assert.throws(()=>normalizeCustomStyles({0:{...custom[0],sections:{[key]:{kick:[]}}}},STYLES),/Invalid/);
});
