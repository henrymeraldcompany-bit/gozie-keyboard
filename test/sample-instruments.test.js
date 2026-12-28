import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SAMPLE_LIMIT,MAX_SAMPLE_PCM,MAX_SAMPLE_FILE,decodeSampleWAV,decodeSamplePCM,normalizeSampleBank,normalizeSampleMapping,defaultSampleMapping,addWavSample,sampleAssetFile,importSampleAsset,updateSampleMapping,sampleFor,sampleLabel,referencesSample,samplePitchRate,sampleAudioBuffer} from '../src/sample-instruments.js';
import {encodePCM16,planAudioRender} from '../src/wav.js';
import {defaultState} from '../src/music.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
import {captureOTS,saveOTS,applyOTS} from '../src/ots.js';
import {newSong,sanitizeSong,writeMIDI,parseMIDI} from '../src/sequencer.js';
const tone=(seconds=.1,rate=8000,hz=440)=>{const x=new Float32Array(Math.floor(seconds*rate));for(let i=0;i<x.length;i++)x[i]=.5*Math.sin(2*Math.PI*hz*i/rate);return encodePCM16([x],rate)};
const one=()=>addWavSample([],tone(),{id:'fixture-a',name:'Original A',root:69});
test('strict local PCM16 WAV, stereo downmix, exact sample buffer and pitch transposition',()=>{
 const wav=encodePCM16([Float32Array.from([0,.5,-.5,1]),Float32Array.from([0,.5,.5,-1])],8000),decoded=decodeSampleWAV(wav),bytes=decodeSamplePCM(decoded.pcm,8),d=new DataView(bytes.buffer);
 assert.equal(decoded.rate,8000);assert.equal(decoded.frames,4);assert.deepEqual(Array.from({length:4},(_,i)=>d.getInt16(i*2,true)),[0,16384,0,0]);
 const bank=one(),asset=bank[0],buf=sampleAudioBuffer({createBuffer:(channels,frames,rate)=>{assert.equal(channels,1);const x=new Float32Array(frames);return {frames,rate,getChannelData:()=>x}}},asset);
 assert.equal(buf.frames,800);assert.equal(buf.rate,8000);assert.equal(buf.getChannelData(0)[0],0);assert(Math.abs(buf.getChannelData(0)[1]-.5*Math.sin(2*Math.PI*440/8000))<.0001);
 assert.equal(samplePitchRate(440,69),1);assert.equal(samplePitchRate(880,69),2);assert.equal(samplePitchRate(220,69),.5);assert.equal(samplePitchRate(442,69),442/440);
});
test('invalid/incomplete/unsupported WAV and data bounds reject before changing prior bank',()=>{
 const bank=one(),valid=tone(),bad=valid.slice();bad[0]=0;
 for(const x of [bad,valid.slice(0,43),valid.slice(0,valid.length-1),new Uint8Array(MAX_SAMPLE_FILE+1),tone(5.1,8000),tone(.1,96000)])assert.throws(()=>addWavSample(bank,x,{id:'bad',name:'Bad'}));
 const fmt=valid.slice();new DataView(fmt.buffer).setUint16(20,3,true);assert.throws(()=>decodeSampleWAV(fmt),/PCM WAV/);
 const align=valid.slice();new DataView(align.buffer).setUint16(32,4,true);assert.throws(()=>decodeSampleWAV(align),/PCM WAV/);
 assert.equal(bank.length,1);assert.throws(()=>normalizeSampleBank([{...bank[0],pcm:'!!!!'}]),/PCM/);assert.throws(()=>normalizeSampleBank([{...bank[0],frames:999999}]),/frame/);
});
test('asset limits, stable identity recovery, duplicate protection and independent mappings',()=>{
 let bank=one();const file=sampleAssetFile(bank[0]);assert.deepEqual(importSampleAsset([],file),bank);assert.throws(()=>importSampleAsset(bank,file),/already/);
 bank=addWavSample(bank,tone(),{id:'fixture-b',name:'Original A',root:60});assert.equal(bank[1].name,'Original A (2)');
 const old=bank[0].mapping,m={...old,root:69,low:60,high:81,level:1.5,loop:true};const next=updateSampleMapping(bank,m);assert.deepEqual(next[0].mapping,m);assert.deepEqual(bank[0].mapping,old);assert.equal(next[0].pcm,bank[0].pcm);
 assert.throws(()=>normalizeSampleMapping({...old,low:70}),/mapping/);assert.throws(()=>normalizeSampleMapping({...old,high:127}),/mapping/);assert.throws(()=>normalizeSampleMapping({...old,attack:-1}),/attack/);
 let full=[];for(let i=0;i<SAMPLE_LIMIT;i++)full=addWavSample(full,tone(.005),{id:'i'+i,name:'N'+i});assert.throws(()=>addWavSample(full,tone(.005),{id:'extra',name:'Extra'}),/full/);
 const big=tone(5,48000);let large=addWavSample([],big,{id:'big1',name:'Big1'});large=addWavSample(large,big,{id:'big2',name:'Big2'});assert(large.reduce((n,x)=>n+2*x.frames,0)<MAX_SAMPLE_PCM);assert.throws(()=>addWavSample(large,big,{id:'big3',name:'Big3'}),/1 MiB/);
});
test('project contains sample PCM once; setup, OTS, sequence references and missing fallback survive',()=>{
 const bank=one(),state=defaultState();state.sampleBank=bank;state.parts[0].sample={...bank[0].mapping,low:60,high:81};const setup={...state};delete setup.sampleBank;
 const project=emptyProject();project.settings={...state,patchBank:[]};project.registrations=[setup];project.playlist=[{name:'Fixture',setup}];const restored=validateProject(project);
 assert.deepEqual(restored.settings.sampleBank,bank);assert.deepEqual(restored.registrations[0].parts[0].sample,state.parts[0].sample);assert.equal(restored.registrations[0].sampleBank.length,0);assert.equal(JSON.stringify(restored).split(bank[0].pcm).length-1,1);
 const recalled=registrationRecall(state,setup,{enabled:false,categories:[]});assert.equal(recalled.sampleBank,bank);assert.deepEqual(recalled.parts[0].sample,state.parts[0].sample);
 const neutral=defaultState(),freeze=registrationRecall(neutral,setup,{enabled:true,categories:['voices']});assert(!freeze.parts[0].sample);
 const custom=saveOTS(state,1,captureOTS(state,'Local sample'));assert.deepEqual(applyOTS(custom,1).parts[0].sample,state.parts[0].sample);assert(!applyOTS(custom,0).parts[0].sample);
 assert(referencesSample([restored,custom],bank[0].id));assert(!referencesSample({sampleBank:bank},bank[0].id));assert.equal(sampleFor(state.parts[0].sample,[]),null);assert.equal(sampleLabel(state.parts[0],[],'Piano'),'Missing sample · Piano');
 const song=newSong();song.tracks[0]={...song.tracks[0],override:true,sample:{...bank[0].mapping}};song.events=[{id:1,note:69,tick:0,length:480,channel:0,velocity:100,program:0}];
 const sanitized=sanitizeSong(song);assert.deepEqual(sanitized.tracks[0].sample,bank[0].mapping);assert.equal(planAudioRender(sanitized).events[0].voice,undefined);assert.equal(parseMIDI(writeMIDI(song)).events[0].note,69);
 assert(referencesSample(sanitized,bank[0].id));assert(!Object.hasOwn(sanitized,'sampleBank'));
});
