import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,defaultState,makeChord,patternEvents} from '../src/music.js';
import {sectionGrid,sectionTransport,phraseBars,normalizeCustomStyles,fillUsesLegacy,toggleStyleStep,clearStyleSection,resetStyleSection,copyStyleSection,setStyleNoteTrack,styleNoteTrack,putStyleNote} from '../src/style-creator.js';
import {boundaryTransition} from '../src/arranger-transition.js';
import {snapshotUserStyle,styleFile,parseStyleFile,runtimeStyle} from '../src/user-styles.js';
import {validateProject,emptyProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
const C=makeChord(0),G=makeChord(7,'minor'),s=STYLES[12],N=(value=55)=>({step:2,mode:'fixed',value,octave:0,velocity:98,length:2.5});
const bar=(style,key,custom={},variation=0,chord=C)=>{const t=sectionTransport(key,variation);return Array.from({length:style.beats*4},(_,i)=>patternEvents(style,i,t.variation,chord,t.section,custom,t.bar))};
const sortable=events=>events.map(es=>[...es].sort((a,b)=>a.part-b.part||a.n-b.n||a.duration-b.duration));
test('all 24 rhythmic styles have four genuinely distinct one-bar destination fills in 3/4 or 4/4',()=>{
 for(const style of STYLES){
  const keys=['fill0','fill1','fill2','fill3'];
  assert.equal(new Set(keys.map(k=>JSON.stringify(sectionGrid(style,k)))).size,4,style.name);
  for(const [i,key] of keys.entries()){
   assert.equal(sectionTransport(key,3-i).variation,i);assert.equal(phraseBars(key),1);
   assert.deepEqual(bar(style,key,{},0),bar(style,key,{},3));
   assert.equal(bar(style,key,{},0).length,style.beats*4);
  }
 }
});
test('old classic fill fallback preserves trigger graph and note data; first edit snapshots independently and reset re-inherits',()=>{
 let m=clearStyleSection({},s,'fill');m=toggleStyleStep(m,s,'fill','kick',0);m=toggleStyleStep(m,s,'fill','snare',4);m=setStyleNoteTrack(m,s,'fill','bass',[N()]);m=setStyleNoteTrack(m,s,'fill','pad',[]);
 const original=JSON.parse(JSON.stringify(m));
 for(let i=0;i<4;i++){const k='fill'+i;assert(fillUsesLegacy(m[12],k));assert.deepEqual(bar(s,k,m[12],0,G),bar(s,'fill',m[12],i,G));assert.deepEqual(styleNoteTrack(m[12],k,'bass'),[N()]);assert.deepEqual(styleNoteTrack(m[12],k,'pad'),[])}
 m=toggleStyleStep(m,s,'fill2','crash',10);assert(!fillUsesLegacy(m[12],'fill2'));assert.deepEqual(m[12].sections.fill,original[12].sections.fill);assert.deepEqual(m[12].noteSections.fill,original[12].noteSections.fill);
 const edited=bar(s,'fill2',m[12],0,G);assert.deepEqual(sortable(edited.map(a=>a.filter(e=>e.n!==49))),sortable(bar(s,'fill',m[12],2,G)));assert(edited[10].some(e=>e.n===49));
 m=putStyleNote(m,s,'fill2','bass',N(57),0);assert.deepEqual(styleNoteTrack(m[12],'fill2','bass'),[N(57)]);assert.deepEqual(styleNoteTrack(m[12],'fill','bass'),[N()]);
 m=toggleStyleStep(m,s,'fill','kick',2);assert(!sectionGrid(s,'fill2',0,m[12]).kick.includes(2));assert(sectionGrid(s,'fill1',0,m[12]).kick.includes(2));
 m=resetStyleSection(m,s,'fill2');assert(fillUsesLegacy(m[12],'fill2'));assert.deepEqual(bar(s,'fill2',m[12]),bar(s,'fill',m[12],2));
});
test('note-only legacy fallback, explicit silence, copy and restore trigger mode preserve independence',()=>{
 let m=setStyleNoteTrack({},s,'fill','bass',[N()]);assert(fillUsesLegacy(m[12],'fill0'));
 m=copyStyleSection(m,s,'fill0','fill1');assert.deepEqual(styleNoteTrack(m[12],'fill1','bass'),[N()]);assert(!fillUsesLegacy(m[12],'fill1'));
 m=setStyleNoteTrack(m,s,'fill0','bass',null);assert.equal(styleNoteTrack(m[12],'fill0','bass'),null);assert.deepEqual(styleNoteTrack(m[12],'fill','bass'),[N()]);assert(!fillUsesLegacy(m[12],'fill0'));
 m=clearStyleSection(m,s,'fill3');assert.equal(bar(s,'fill3',m[12]).flat().length,0);assert.deepEqual(styleNoteTrack(m[12],'fill','bass'),[N()]);
 for(const e of [{base:{},sections:{fill4:{kick:[0]}}},{base:{},sections:{'fill0@2':{kick:[0]}}},{base:{},sections:{},lengths:{fill1:2}}])assert.throws(()=>normalizeCustomStyles({12:e},STYLES),/Invalid/);
});
test('dedicated fill note/trigger data survives portable JSON and project/registration, auto fill is neutral and Style Freeze aware',()=>{
 let state={...defaultState(),style:12,tempo:118,autoFill:true};state.custom=setStyleNoteTrack(clearStyleSection({},s,'fill2'),s,'fill2','bass',[N()]);
 const saved=snapshotUserStyle(state,STYLES,'fill-fixture','Fill fixture'),parsed=parseStyleFile(styleFile(saved,STYLES),STYLES);
 assert.deepEqual(parsed.custom,saved.custom);assert.deepEqual(bar(runtimeStyle(parsed),'fill2',parsed.custom),bar(s,'fill2',state.custom[12]));assert(!Object.hasOwn(parsed,'autoFill'));
 const p=emptyProject();p.settings={...state,patchBank:[]};p.registrations=[p.settings];const restored=validateProject(p);assert.equal(restored.settings.autoFill,true);assert.deepEqual(restored.settings.custom,state.custom);assert.equal(restored.registrations[0].autoFill,true);
 const old=emptyProject();delete old.settings.autoFill;assert.equal(validateProject(old).settings.autoFill,false);
 const neutral={...defaultState(),autoFill:false},frozen=registrationRecall(neutral,state,{enabled:true,categories:['style']});assert.equal(frozen.autoFill,false);assert.equal(registrationRecall(neutral,state,{enabled:false,categories:[]}).autoFill,true);
});
const T=(section,variation,pending,autoFill=true,bar=3,sectionReturn=3)=>boundaryTransition({section,variation,pending,autoFill,bar,sectionReturn});
test('transition policy queues one destination fill then Main; manual fill and Break stay compatible',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  assert.deepEqual(T('main',i,'main'+j,false),{kind:'main',variation:j});
  assert.deepEqual(T('main',i,'main'+j),i===j?{kind:'main',variation:j}:{kind:'section',section:'fill'+j});
  assert.deepEqual(T('fill'+j,i,null),{kind:'main',variation:j});
  assert.deepEqual(T('fill'+j,i,'main'+i),{kind:'main',variation:i});
  assert.deepEqual(T('main',i,'fill'+j),{kind:'section',section:'fill'+j});
  assert.deepEqual(T('break',i,null),{kind:'main',variation:i});
  assert.deepEqual(T('fill',i,null),{kind:'main',variation:i});
 }
 assert.deepEqual(T('intro3',1,null,true,2,3),{kind:'continue'});
 assert.deepEqual(T('intro3',1,null),{kind:'main',variation:1});
 assert.deepEqual(T('ending3',1,null),{kind:'stop'});
 assert.deepEqual(T('ending3',1,'main2'),{kind:'main',variation:2});
 assert.deepEqual(T('fill1',0,'break'),{kind:'section',section:'break'});
});
