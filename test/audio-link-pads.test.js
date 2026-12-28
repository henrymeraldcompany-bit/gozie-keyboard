import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultPads,normalizePads,audioPadAsset,setPadMode,assignAudioPad,togglePadNote} from '../src/pads.js';
import {addWavSample,referencesSample,sampleAssetFile,importSampleAsset} from '../src/sample-instruments.js';
import {encodePCM16} from '../src/wav.js';
import {emptyProject,validateProject} from '../src/project.js';
import {defaultRegistrationMemory,saveSlot,registrationRecall} from '../src/registration-memory.js';
const fixture=()=>addWavSample([],encodePCM16([new Float32Array(8000).fill(.1)],8000),{id:'audio_fixture',name:'Local original signal',root:69});
test('Audio Link mode migrates legacy note pads unchanged, uses references only and rejects malformed payloads',()=>{
 const d=defaultPads(),old=structuredClone(d),bank=fixture();assert.deepEqual(normalizePads(d),old);
 const original=d.banks[0][0];let pad=setPadMode(original,'audio');assert.equal(pad.events.length,0);assert.equal(pad.sample,null);assert.equal(pad.audioLevel,.8);assert.deepEqual(original,old.banks[0][0]);
 pad=assignAudioPad(pad,bank[0].id,bank);assert.deepEqual(pad.sample,{id:'audio_fixture'});assert.equal(audioPadAsset(pad,bank),bank[0]);assert.equal(audioPadAsset(pad,[]),null);assert.throws(()=>assignAudioPad(pad,'other',bank));assert(!togglePadNote(pad,0,60));d.banks[0][0]=pad;
 assert.deepEqual(normalizePads(d),d);for(const patch of [{audioLevel:2},{sample:{id:'bad/id'}},{events:[{step:0,value:60,velocity:100,length:1}]}]){const invalid=structuredClone(d);Object.assign(invalid.banks[0][0],patch);assert.throws(()=>normalizePads(invalid))}
 assert.deepEqual(setPadMode(pad,'fixed'),{...old.banks[0][0],mode:'fixed',events:[]});assert.equal(assignAudioPad(pad,null,bank).sample,null);
});
test('full backup persists PCM once, registration reference and missing asset recovery survive independently',()=>{
 const bank=fixture(),p=emptyProject();p.settings.sampleBank=bank;p.settings.pads=defaultPads();const pad=assignAudioPad(setPadMode(p.settings.pads.banks[0][0],'audio'),bank[0].id,bank);pad.audioLevel=.36;pad.repeat=true;pad.sync=true;p.settings.pads.banks[0][0]=pad;
 const {sampleBank,...setup}=p.settings;p.registrationMemory=saveSlot(defaultRegistrationMemory(),0,setup,'Audio cue');const json=JSON.stringify(p);assert.equal(json.split(bank[0].pcm).length-1,1);const back=validateProject(JSON.parse(json));assert.deepEqual(back.settings.pads.banks[0][0],pad);assert.deepEqual(back.registrationMemory.banks[0].slots[0].setup.pads.banks[0][0],pad);assert(referencesSample(back.settings,bank[0].id));assert(referencesSample(back.registrationMemory,bank[0].id));
 const missing=structuredClone(back);missing.settings.sampleBank=[];const restored=validateProject(missing);assert.equal(audioPadAsset(restored.settings.pads.banks[0][0],restored.settings.sampleBank),null);restored.settings.sampleBank=importSampleAsset([],sampleAssetFile(bank[0]));assert.equal(audioPadAsset(restored.settings.pads.banks[0][0],restored.settings.sampleBank).id,bank[0].id);assert.deepEqual(registrationRecall(restored.settings,restored.registrationMemory.banks[0].slots[0].setup,{enabled:false}).pads.banks[0][0],pad)
});
