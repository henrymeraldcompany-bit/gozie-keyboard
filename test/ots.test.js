import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,defaultState,makeChord,patternEvents} from '../src/music.js';
import {factoryOTS,applyOTS,captureOTS,saveOTS,resolvedOTS,normalizeOTSBank,normalizeOTSOverrides} from '../src/ots.js';
import {snapshotUserStyle,recallUserStyle,styleFile,parseStyleFile,validateUserStyle} from '../src/user-styles.js';
import {registrationRecall} from '../src/registration-memory.js';
import {emptyProject,validateProject} from '../src/project.js';
test('24 rhythm patterns preserve earlier IDs and are genuinely distinct valid trigger graphs',()=>{
 assert.equal(STYLES[0].name,'Afro Groove');assert.equal(STYLES[11].name,'Acoustic Folk');assert.equal(STYLES[12].name,'Afro 12 Pulse');assert.equal(STYLES.length,24);
 const signature=s=>JSON.stringify(['kick','snare','hat','bass','chord'].map(k=>s[k]));
 assert.equal(new Set(STYLES.map(signature)).size,24);
 for(const s of STYLES){for(const k of ['kick','snare','hat','bass','chord'])assert(s[k].every(n=>Number.isInteger(n)&&n>=0&&n<s.beats*4));const actual=Array.from({length:s.beats*4},(_,i)=>patternEvents(s,i,0,makeChord(0))).flatMap((events,i)=>events.some(e=>e.part===4&&e.n===36)?[i]:[]);assert.deepEqual(actual,s.kick)}
});
test('four original factory OTS per style, snapshot affects only three right-hand parts',()=>{
 for(const s of STYLES){const slots=Array.from({length:4},(_,i)=>factoryOTS(s.id,i));assert.equal(new Set(slots.map(x=>JSON.stringify(x.parts))).size,4);assert.deepEqual(normalizeOTSBank(slots),slots)}
 const state={...defaultState(),style:12};state.parts[3].volume=.13;state.parts[0].patch={model:'custom'};const applied=applyOTS(state,3);assert.notEqual(applied.parts[0].voice,state.parts[0].voice);assert.equal(applied.parts[2].enabled,true);assert.equal(applied.parts[0].patch,undefined);assert.deepEqual(applied.parts.slice(3),state.parts.slice(3));assert.equal(applied.tempo,state.tempo);assert.deepEqual(applied.custom,state.custom)
});
test('independent user bank and portable OTS copies, malformed slots rejected',()=>{
 let state={...defaultState(),style:12};state.parts[0].voice=45;state.parts[0].patch={model:'custom',cutoff:2400};state=saveOTS(state,1,captureOTS(state,'Personal B'));
 const saved=snapshotUserStyle(state,STYLES,'ots1','Personal rhythm');assert.equal(saved.ots[1].parts[0].voice,45);assert.equal(saved.ots[1].parts[0].patch.cutoff,2400);
 state.parts[0].voice=6;state=saveOTS(state,1,captureOTS(state,'Updated B'));assert.equal(resolvedOTS(state)[1].parts[0].voice,6);assert.equal(saved.ots[1].parts[0].voice,45);
 const recalled=recallUserStyle(state,parseStyleFile(styleFile(saved,STYLES),STYLES),STYLES);assert.equal(applyOTS(recalled,1).parts[0].voice,45);
 const changed=saveOTS(recalled,1,null);assert.equal(changed.userStyle.ots[1].parts[0].voice,factoryOTS(12,1).parts[0].voice);assert.deepEqual(changed.otsOverrides,state.otsOverrides);
 const invalid=structuredClone(saved);invalid.ots[0].parts[0].voice=999;assert.throws(()=>validateUserStyle(invalid,STYLES),/Invalid OTS/);assert.throws(()=>normalizeOTSOverrides({99:[null,null,null,null]}),/Invalid OTS/);
 const legacy=structuredClone(saved);delete legacy.ots;assert.equal(resolvedOTS(recallUserStyle(state,legacy,STYLES))[1].parts[0].voice,factoryOTS(12,1).parts[0].voice);
});
test('saved setup OTS snapshot is exact even if factory overrides change, global bank and Freeze preserved',()=>{
 let state={...defaultState(),style:12,otsLink:true};state.parts[0].voice=45;state=saveOTS(state,2,captureOTS(state,'Old C'));const saved={...state,otsSnapshot:{factory:12,slots:resolvedOTS(state)}};
 state.parts[0].voice=6;state=saveOTS(state,2,captureOTS(state,'New C'));const p=emptyProject();p.settings=state;p.registrations=[saved];const restored=validateProject(p);
 const recalled=registrationRecall(restored.settings,restored.registrations[0],{enabled:false});assert.equal(resolvedOTS(recalled)[2].parts[0].voice,45);assert.equal(recalled.otsOverrides[12][2].parts[0].voice,6);
 const frozen=registrationRecall(state,saved,{enabled:true,categories:['style']});assert.equal(resolvedOTS(frozen)[2].parts[0].voice,6);assert(frozen.otsLink);
 const old=emptyProject();delete old.settings.otsOverrides;delete old.settings.otsSnapshot;delete old.settings.otsLink;assert.deepEqual(validateProject(old).settings.otsOverrides,{});
});
