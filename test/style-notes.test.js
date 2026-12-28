import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,makeChord,patternEvents} from '../src/music.js';
import {normalizeStyleNote,normalizeNoteTrack,styleNotePitch,MAX_TRACK_NOTES} from '../src/style-notes.js';
import {sectionGrid,sectionTransport,normalizeCustomStyles,setStyleNoteTrack,styleNoteTrack,putStyleNote,removeStyleNote,seedStyleNotes,toggleStyleStep,copyStyleSection,clearStyleSection,resetStyleSection,resizeStylePhrase} from '../src/style-creator.js';
import {emptyProject,validateProject} from '../src/project.js';
import {snapshotUserStyle,styleFile,parseStyleFile,resizeUserStyle} from '../src/user-styles.js';
const s=STYLES[12],C=makeChord(0,'major'),Gm=makeChord(7,'minor'),N=(step,mode='degree',value=0,octave=0,velocity=100,length=1)=>({step,mode,value,octave,velocity,length});
const forTrack=(style,custom,key,track,chord=C)=>{const t=sectionTransport(key),part={bass:5,chord:6,pad:7,phrase:8}[track];return Array.from({length:style.beats*4},(_,step)=>patternEvents(style,step,t.variation,chord,t.section,custom,t.bar).filter(e=>e.part===part).map(e=>({...e,step}))).flat()};
test('explicit degree, inversion-bass, fixed pitch and octave semantics cross real chord qualities',()=>{
 assert.equal(styleNotePitch('bass',N(0),C),36);assert.equal(styleNotePitch('bass',N(0),Gm),43);
 assert.equal(styleNotePitch('chord',N(0,'degree',1),C),52);assert.equal(styleNotePitch('chord',N(0,'degree',1),Gm),58);
 assert.equal(styleNotePitch('chord',N(0,'degree',3),C),60);assert.equal(styleNotePitch('chord',N(0,'degree',-1),C),43);
 assert.equal(styleNotePitch('pad',N(0,'fixed',67,-1),Gm),55);assert.equal(styleNotePitch('phrase',N(0,'bass',2),makeChord(0,'major',7)),69);
 let x=setStyleNoteTrack({},s,'main0','chord',[N(2,'degree',1,0,90,.5),N(2,'fixed',67,0,75,.75)]);
 assert.deepEqual(forTrack(s,x[12],'main0','chord',C).map(e=>[e.n,e.step,e.duration,e.velocity]),[[52,2,.5,90/127],[67,2,.75,75/127]]);
 assert.deepEqual(forTrack(s,x[12],'main0','chord',Gm).map(e=>e.n),[58,67]);assert.deepEqual(forTrack(s,x[12],'main0','chord',null),[]);
 assert.deepEqual(sectionGrid(s,'main0',0,x[12]).chord,[2]);assert.deepEqual(forTrack(s,x[12],'main0','bass',C),forTrack(s,{},'main0','bass',C));
});
test('note override is independent of legacy trigger graph; explicit empty, edit, remove and restore',()=>{
 let x=toggleStyleStep({},s,'main0','bass',1);const before=forTrack(s,x[12],'main0','bass');x=setStyleNoteTrack(x,s,'main0','bass',[]);assert.deepEqual(forTrack(s,x[12],'main0','bass'),[]);assert.deepEqual(sectionGrid(s,'main0',0,x[12]).bass,[]);
 x=putStyleNote(x,s,'main0','bass',N(0));x=putStyleNote(x,s,'main0','bass',N(4,'bass',2,1,110,.75),0);assert.equal(styleNoteTrack(x[12],'main0','bass')[0].step,4);
 assert.throws(()=>toggleStyleStep(x,s,'main0','bass',2),/note editor/);x=removeStyleNote(x,s,'main0','bass',0);assert.deepEqual(styleNoteTrack(x[12],'main0','bass'),[]);
 x=setStyleNoteTrack(x,s,'main0','bass',null);assert.deepEqual(forTrack(s,x[12],'main0','bass'),before);assert.equal(styleNoteTrack(x[12],'main0','bass'),null);
});
test('seeding derives editable C-major notes; copying and resizing preserve distinct bars safely',()=>{
 let x=resizeStylePhrase({},s,'main0',2),old=forTrack(s,x[12],'main0','chord');x=seedStyleNotes(x,s,'main0','chord');const seeded=forTrack(s,x[12],'main0','chord');assert.deepEqual(seeded.map(e=>[e.n,e.step,e.duration]).sort(),old.map(e=>[e.n,e.step,e.duration]).sort());
 x=copyStyleSection(x,s,'main0','main0@2');assert.deepEqual(styleNoteTrack(x[12],'main0@2','chord'),styleNoteTrack(x[12],'main0','chord'));x=putStyleNote(x,s,'main0@2','chord',N(11,'fixed',72),0);assert.notDeepEqual(styleNoteTrack(x[12],'main0@2','chord'),styleNoteTrack(x[12],'main0','chord'));const shrunk=resizeStylePhrase(x,s,'main0',1);assert(!Object.hasOwn(shrunk[12].noteSections,'main0@2'));assert(styleNoteTrack(x[12],'main0@2','chord'));
 const reset=resetStyleSection(x,s,'main0');assert.equal(styleNoteTrack(reset[12],'main0','chord'),null);const clear=clearStyleSection(x,s,'main0@2');assert.equal(styleNoteTrack(clear[12],'main0@2','chord'),null);assert.deepEqual(forTrack(s,clear[12],'main0@2','chord'),[]);
});
test('portable style, meter migration, registration and project retain note-level settings; invalid input rejected',()=>{
 const a=STYLES[0];let custom=resizeStylePhrase({},a,'main2',4);custom=setStyleNoteTrack(custom,a,'main2@4','pad',[N(4,'degree',2,1,80,2.25),N(15,'fixed',70)]);
 const p=emptyProject();p.settings.custom=custom;p.registrations=[p.settings];const valid=validateProject(p);assert.deepEqual(valid.settings.custom,custom);assert.deepEqual(valid.registrations[0].custom,custom);
 const user=snapshotUserStyle(p.settings,STYLES,'note-style','Original notes');assert.deepEqual(parseStyleFile(styleFile(user,STYLES),STYLES),user);const resized=resizeUserStyle(user,3,STYLES);assert.deepEqual(resized.custom.noteSections['main2@4'].pad,[N(4,'degree',2,1,80,2.25)]);
 for(const n of [N(12),N(0,'fixed',128),N(0,'degree',9),N(0,'bass',13),N(0,'degree',0,4),N(0,'degree',0,0,0),N(0,'degree',0,0,90,17),{...N(0),hidden:true}])assert.throws(()=>normalizeStyleNote(n,12),/Invalid style note/);
 assert.throws(()=>normalizeNoteTrack([N(0),N(0)],12),/Duplicate/);assert.throws(()=>normalizeNoteTrack(Array(MAX_TRACK_NOTES+1).fill(N(0)),12),/Too many/);
 for(const entry of [{base:{},sections:{},noteSections:{'main0@2':{bass:[N(0)]}}},{base:{},sections:{},noteSections:{main0:{kick:[N(0)]}}},{base:{},sections:{},noteSections:{main0:{bass:[N(12)]}}}])assert.throws(()=>normalizeCustomStyles({12:entry},STYLES),/Invalid/);
});
