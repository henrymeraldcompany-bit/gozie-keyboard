import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,defaultState,makeChord,patternEvents} from '../src/music.js';
import {STYLE_SECTIONS,sectionTransport,sectionGrid,toggleStyleStep,clearStyleSection} from '../src/style-creator.js';
import {USER_STYLE_LIMIT,validateUserStyle,normalizeUserStyles,snapshotUserStyle,runtimeStyle,recallUserStyle,insertUserStyle,updateUserStyle,deleteUserStyle,userStyleDirty,toggleUserBase,resizeUserStyle,styleFile,parseStyleFile,importUserStyle} from '../src/user-styles.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
const chord=makeChord(4,'minor');
const make=(id='a',name='My style',source=0)=>snapshotUserStyle({...defaultState(),style:source,tempo:STYLES[source].tempo},STYLES,id,name);
test('Save As snapshots all factory/legacy patterns and exact generated events independently',()=>{
 for(const source of STYLES){
  const state={...defaultState(),style:source.id,tempo:source.tempo,custom:{[source.id]:{base:{kick:[0,4],hat:[2,6]},sections:{main1:{snare:[3],phrase:[]}}}}};
  const saved=snapshotUserStyle(state,STYLES,'a','Copy of '+source.name),runtime=runtimeStyle(saved);
  assert.equal(saved.beats,source.beats);assert.deepEqual(saved.base.kick,[0,4]);assert.deepEqual(saved.custom.base,{});assert.deepEqual(saved.custom.sections.main1.snare,[3]);
  for(let v=0;v<4;v++)for(const [key] of STYLE_SECTIONS){
   const t=sectionTransport(key,v);
   for(let i=0;i<source.beats*4;i++)assert.deepEqual(patternEvents(runtime,i,t.variation,chord,t.section,saved.custom,t.bar),patternEvents(source,i,t.variation,chord,t.section,state.custom[source.id],t.bar));
  }
 }
});
test('user draft edits, Save As and explicit Update never mutate unrelated styles or factory state',()=>{
 const state=defaultState(),a=make('a','A'),b=make('b','B');let bank=insertUserStyle(insertUserStyle([],a,STYLES),b,STYLES);
 let draft=recallUserStyle(state,a,STYLES);assert(!userStyleDirty(draft,bank,STYLES));
 draft.userStyle=toggleUserBase(draft.userStyle,'kick',0,STYLES);
 const edited=toggleStyleStep({0:draft.userStyle.custom},runtimeStyle(draft.userStyle),'main3','crash',2,3);draft.userStyle={...draft.userStyle,custom:edited[0]};draft.tempo=142;draft.variation=2;
 assert(userStyleDirty(draft,bank,STYLES));assert.deepEqual(bank[0],a);assert.deepEqual(bank[1],b);assert.deepEqual(state.custom,{});
 const c=snapshotUserStyle(draft,STYLES,'c','C');bank=insertUserStyle(bank,c,STYLES);assert.deepEqual(bank[0],a);assert.equal(bank[2].tempo,142);
 const update=snapshotUserStyle(draft,STYLES,'a','A updated');bank=updateUserStyle(bank,update,STYLES);assert.equal(bank[0].tempo,142);assert.deepEqual(bank[1],b);assert.deepEqual(bank[2],c);
 assert.equal(deleteUserStyle(bank,'a').length,2);assert.equal(draft.userStyle.id,'a');
});
test('meter changes safely remove unreachable steps from the draft only; base/section tracks remain independent',()=>{
 let a=make();const custom=clearStyleSection({0:a.custom},runtimeStyle(a),'main0');a={...a,custom:custom[0]};
 let d=toggleUserBase(a,'kick',15,STYLES);const modified=toggleStyleStep({0:d.custom},runtimeStyle(d),'main0','snare',15);d={...d,custom:modified[0]};
 const shrunk=resizeUserStyle(d,3,STYLES);assert.equal(shrunk.beats,3);assert(!shrunk.base.kick.includes(15));assert.deepEqual(shrunk.custom.sections.main0.snare,[]);
 assert(d.base.kick.includes(15));assert.deepEqual(d.custom.sections.main0.snare,[15]);assert.deepEqual(sectionGrid(runtimeStyle(shrunk),'main0',0,shrunk.custom).kick,[]);
 assert.throws(()=>resizeUserStyle(d,7,STYLES),/Invalid/);
});
test('strict GOZIE style JSON imports as new, safely suffixing duplicate name and preserving original entry',()=>{
 const a=make('a','Original');const bank=insertUserStyle([],a,STYLES),file=styleFile(a,STYLES);
 assert.deepEqual(parseStyleFile(JSON.parse(JSON.stringify(file)),STYLES),a);const imported=importUserStyle(bank,file,'b',STYLES);assert.equal(imported[1].name,'Original (2)');assert.equal(imported[1].id,'b');assert.deepEqual(imported[0],a);
 const before=JSON.stringify(bank);
 for(const v of [{format:'OEM',version:1,style:a},{...file,version:9},{...file,style:{...a,sourceFactory:99}},{...file,style:{...a,base:{...a.base,kick:[16]}}},{...file,style:{...a,custom:{base:{},sections:{invalid:{kick:[]}}}}},{...file,style:{...a,hidden:'unexpected'}}])assert.throws(()=>importUserStyle(bank,v,'b',STYLES),/Invalid|Unknown|Not a/);
 assert.equal(JSON.stringify(bank),before);assert.throws(()=>insertUserStyle(bank,make('b','Original'),STYLES),/unique/);assert.throws(()=>normalizeUserStyles([a,a],STYLES),/Duplicate/);
 let full=[];for(let i=0;i<USER_STYLE_LIMIT;i++)full=insertUserStyle(full,make('u'+i,'Style '+i),STYLES);assert.throws(()=>insertUserStyle(full,a,STYLES),/full/);
});
test('full project restores entire bank and exact active registration snapshot after library update/delete; V1 keeps omitted bank',()=>{
 const a=make('a','Original'),b=make('b','Second',8);const p=emptyProject();p.userStyles=[a,b];p.settings=recallUserStyle(p.settings,a,STYLES);p.registrations=[p.settings];p.playlist=[{name:'Saved setup',setup:p.settings}];
 let active=recallUserStyle(p.settings,a,STYLES);active.userStyle=toggleUserBase(active.userStyle,'snare',14,STYLES);active.tempo=155;
 p.userStyles=updateUserStyle(p.userStyles,snapshotUserStyle(active,STYLES,'a','Original'),STYLES);p.settings=active;
 const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(restored.settings.userStyle,active.userStyle);assert.deepEqual(restored.userStyles,p.userStyles);
 assert.deepEqual(restored.registrations[0].userStyle,a);assert.equal(restored.registrations[0].tempo,a.tempo);assert.deepEqual(restored.playlist[0].setup.userStyle,a);
 const selected=registrationRecall(restored.settings,restored.registrations[0],{enabled:false,categories:[]});assert.deepEqual(selected.userStyle,a);assert.equal(selected.tempo,a.tempo);
 const frozen=registrationRecall(restored.settings,restored.registrations[0],{enabled:true,categories:['style']});assert.deepEqual(frozen.userStyle,active.userStyle);assert.equal(frozen.tempo,155);
 const v1=validateProject({version:1,settings:restored.settings},restored);assert.deepEqual(v1.userStyles,restored.userStyles);
 const old={...emptyProject()};delete old.userStyles;delete old.settings.userStyle;assert.deepEqual(validateProject(old).userStyles,[]);assert.equal(validateProject(old).settings.userStyle,null);
});
