import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioStyleBeatChoices,audioStyleSourceBPM,assignAudioStyle,audioStyleAsset,audioStyleBeat,normalizeAudioStyle} from '../src/audio-style.js';
import {defaultSampleMapping,encodeSamplePCM,referencesSample} from '../src/sample-instruments.js';
import {STYLES,defaultState,patternEvents,makeChord} from '../src/music.js';
import {setStyleAudioMapping,styleAudioMapping,sectionKey,clearStyleSection,copyStyleSection,resizeStylePhrase,resetStyleSection,normalizeCustomStyles,toggleStyleStep,styleNoteTrack,setStyleNoteTrack,fillUsesLegacy} from '../src/style-creator.js';
import {snapshotUserStyle,validateUserStyle,styleFile,parseStyleFile,resizeUserStyle,recallUserStyle} from '../src/user-styles.js';
import {validateProject,emptyProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
const asset=(id='original',frames=16000,rate=8000,value=1)=>({id,name:id,frames,rate,pcm:encodeSamplePCM(new Uint8Array(frames*2).fill(value)),mapping:defaultSampleMapping(id)});
test('source BPM/rate exact, inclusive meter-divisor beats, independent PCM slice bounds and repetition',()=>{
 const a=asset(),m=assignAudioStyle(a,4,.75,4);assert.equal(audioStyleSourceBPM(m),120);assert.deepEqual(audioStyleBeatChoices(4),[1,2,4]);assert.deepEqual(audioStyleBeatChoices(3),[1,3]);
 for(let i=0;i<4;i++){const p=audioStyleBeat(m,[a],i,240,4);assert.equal(p.status,'ready');assert.equal(p.asset,a);assert.equal(p.rate,2);assert.equal(p.offset,.5*i);assert.equal(p.duration,.5);assert.equal(p.outputDuration,.25);assert.equal(p.level,.75)}
 const b=asset('two',8000),two=assignAudioStyle(b,2,1,4);assert.deepEqual([0,1,2,3].map(i=>audioStyleBeat(two,[b],i,120,4).offset),[0,.5,0,.5]);
 const c=asset('three',12001),three=assignAudioStyle(c,3,.8,3);const p=[0,1,2].map(i=>audioStyleBeat(three,[c],i,120,3));assert.equal(p[0].status,'ready');assert(Math.abs(p.reduce((n,x)=>n+x.duration,0)-c.frames/c.rate)<1e-9);assert.equal(p[2].offset+p[2].duration,c.frames/c.rate);assert.throws(()=>assignAudioStyle(c,3,.8,4));assert.throws(()=>assignAudioStyle(a,4,.8,3));
});
test('local asset content change and missing identity fail closed, invalid/unsupported rate and meter rejected',()=>{
 const a=asset(),m=assignAudioStyle(a,4,.8,4);assert.equal(audioStyleAsset(m,[a]),a);assert.equal(audioStyleBeat(m,[],0,120,4).status,'missing');assert.equal(audioStyleBeat(m,[asset('original',16000,8000,2)],0,120,4).status,'missing');assert.equal(audioStyleBeat(m,[{...a,id:'other'}],0,120,4).status,'missing');assert.equal(audioStyleBeat(m,[a],0,20,4).status,'rate');assert.equal(audioStyleBeat(m,[a],4,120,4).status,'invalid');assert.equal(audioStyleBeat(null,[a],0,120,4).status,'empty');assert.throws(()=>normalizeAudioStyle({...m,fingerprint:'bad'},4));assert.throws(()=>assignAudioStyle(asset('short',100),1,1,4),/source tempo/);assert.throws(()=>assignAudioStyle(a,4,1.1,4));
});
test('one independent exact Audio Style mapping per bar; trigger/note edits, legacy fill, copy/reset/shrink',()=>{
 const st=STYLES.find(x=>x.beats===4),a=asset(),m=assignAudioStyle(a,4,.8,4);let custom=setStyleAudioMapping({},st,'main0',m);assert.deepEqual(styleAudioMapping(custom[st.id],'main0'),m);assert.equal(styleAudioMapping(custom[st.id],'main1'),null);assert.deepEqual(patternEvents(st,0,0,makeChord(), 'main',custom[st.id],0),patternEvents(st,0,0,makeChord(),'main',{},0));
 custom=toggleStyleStep(custom,st,'main0','kick',0);custom=setStyleNoteTrack(custom,st,'main0','bass',[{step:0,mode:'fixed',value:48,octave:0,velocity:90,length:1}]);assert.deepEqual(styleAudioMapping(custom[st.id],'main0'),m);assert.equal(styleNoteTrack(custom[st.id],'main0','bass')[0].value,48);
 custom=copyStyleSection(custom,st,'main0','main1');assert.deepEqual(styleAudioMapping(custom[st.id],'main1'),m);custom=clearStyleSection(custom,st,'main1');assert.deepEqual(styleAudioMapping(custom[st.id],'main1'),m);assert.equal(styleNoteTrack(custom[st.id],'main1','bass'),null);
 custom=toggleStyleStep(custom,st,'fill','snare',0);assert(fillUsesLegacy(custom[st.id],'fill1'));custom=setStyleAudioMapping(custom,st,'fill',m);assert.equal(styleAudioMapping(custom[st.id],'fill1'),null);assert(fillUsesLegacy(custom[st.id],'fill1'));
 custom=resizeStylePhrase(custom,st,'main0',2);custom=setStyleAudioMapping(custom,st,'main0@2',m);assert.equal(sectionKey('main',0,1,custom[st.id]),'main0@2');custom=resizeStylePhrase(custom,st,'main0',1);assert.equal(styleAudioMapping(custom[st.id],'main0@2'),null);custom=resetStyleSection(custom,st,'main1');assert.equal(styleAudioMapping(custom[st.id],'main1'),null);assert.deepEqual(normalizeCustomStyles(custom,STYLES),custom);
});
test('portable named user style, full project and registration snapshots retain mapping once, Style Freeze retains current arrangement',()=>{
 const st=STYLES.find(x=>x.beats===4),a=asset(),m=assignAudioStyle(a,4,.8,4),state={...defaultState(),style:st.id,sampleBank:[a],custom:setStyleAudioMapping({},st,'main0',m)};
 const named=snapshotUserStyle(state,STYLES,'local-style','Original audio style');assert.deepEqual(named.custom.audioSections.main0,m);const portable=styleFile(named,STYLES);assert(!JSON.stringify(portable).includes('"pcm"'));assert.deepEqual(parseStyleFile(portable,STYLES),named);assert.throws(()=>resizeUserStyle(named,3,STYLES),/Clear incompatible/);
 const recalled=recallUserStyle(state,named,STYLES),p=emptyProject();p.settings=recalled;p.userStyles=[named];const {sampleBank,multisampleBank,...saved}=recalled;p.registrations=[saved];const out=validateProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(out.settings.userStyle.custom.audioSections.main0,m);assert.deepEqual(out.userStyles[0],named);assert.deepEqual(out.registrations[0].userStyle.custom.audioSections.main0,m);assert(referencesSample(out,a.id));assert.equal(JSON.stringify(out).split(a.pcm).length-1,1);
 const changed={...out.settings,userStyle:null,custom:{}};const freeze={enabled:true,categories:['style']};const keep=registrationRecall(changed,out.registrations[0],freeze);assert.equal(keep.userStyle,null);assert.deepEqual(keep.custom,{});const restore=registrationRecall(changed,out.registrations[0],{enabled:false,categories:[]});assert.deepEqual(restore.userStyle.custom.audioSections.main0,m);assert.deepEqual(restore.sampleBank,[a]);
});
