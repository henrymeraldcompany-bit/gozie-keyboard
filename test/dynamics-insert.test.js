import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DynamicsInsert,resolveCompressor,defaultCompressor,resolveMasterFX,defaultMasterFX,automaticMakeupCompensation,createMasterBus,updateMasterBus} from '../src/dynamics-insert.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
import {newSong,sanitizeSong} from '../src/sequencer.js';
function mock(){
 let compressors=0;
 const param=value=>({value,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}});
 const node=kind=>({kind,edges:[],gain:param(1),frequency:param(350),Q:param(1),connect(n){this.edges.push(n);return n},disconnect(n){this.edges=this.edges.filter(x=>x!==n)}});
 const ctx={currentTime:0,createGain:()=>node('gain'),createBiquadFilter:()=>node('eq'),createDynamicsCompressor:()=>{compressors++;return {...node('compressor'),threshold:param(-24),ratio:param(4),attack:param(.003),release:param(.25),knee:param(30),reduction:-8}}};return {ctx,compressors:()=>compressors}
}
test('compressor values are bounded and bypass remains neutral for prior projects',()=>{
 assert.deepEqual(resolveCompressor(),defaultCompressor());assert.deepEqual(resolveMasterFX(),defaultMasterFX());
 const c=resolveCompressor({enabled:true,threshold:-90,ratio:100,attack:0,release:NaN,knee:99,makeup:-3});assert.deepEqual(c,{enabled:true,threshold:-60,ratio:20,attack:.001,release:.15,knee:40,makeup:0});
 assert.deepEqual(resolveMasterFX({eq:{low:-99,mid:4,high:Infinity}}).eq,{low:-12,mid:4,high:0});
});
test('real routing model lazily allocates independent compressor, bypass returns dry path',()=>{
 const r=mock(),input=r.ctx.createGain(),out=r.ctx.createGain(),a=new DynamicsInsert(r.ctx,input,out),b=new DynamicsInsert(r.ctx,r.ctx.createGain(),out);
 a.update(undefined);b.update({enabled:false,threshold:-50});assert.equal(r.compressors(),0);assert.equal(a.dry.gain.value,1);assert(input.edges.includes(a.dry));assert(a.dry.edges.includes(out));
 a.update({enabled:true,threshold:-50,ratio:12,attack:.005,release:.2,knee:4,makeup:6},true);assert.equal(r.compressors(),1);assert(input.edges.includes(a.node));assert(a.node.edges.includes(a.wet));assert(a.wet.edges.includes(out));assert.equal(a.dry.gain.value,0);assert(Math.abs(a.wet.gain.value-10**(.3)*automaticMakeupCompensation(a.prefs))<1e-9);assert.equal(a.node.threshold.value,-50);assert.equal(a.node.ratio.value,12);assert.equal(a.reduction,-8);assert.equal(b.dry.gain.value,1);
 a.update({enabled:false,threshold:-50},true);assert.equal(a.dry.gain.value,1);assert.equal(a.wet.gain.value,0);assert.equal(a.reduction,0);assert(!input.edges.includes(a.node));assert(!a.wet.edges.includes(out));assert.equal(r.compressors(),1)
});
test('master EQ and compressor buses are independently instantiated and receive same prefs',()=>{
 const r=mock(),a=createMasterBus(r.ctx,r.ctx.createGain()),b=createMasterBus(r.ctx,r.ctx.createGain()),p={eq:{low:-6,mid:3,high:1},compressor:{enabled:true,threshold:-35}};
 updateMasterBus(a,p,0,true);updateMasterBus(b,p,0,true);assert.equal(r.compressors(),2);assert.notEqual(a.insert.node,b.insert.node);assert.equal(a.eq.low.gain.value,-6);assert.equal(b.eq.mid.gain.value,3);assert.equal(a.insert.node.threshold.value,-35)
});
test('project and registration mixer freeze, sequence snapshots survive with independent channel values',()=>{
 const p=emptyProject();delete p.settings.masterFX;assert.deepEqual(validateProject(p).settings.masterFX,defaultMasterFX());p.settings.masterFX=resolveMasterFX({eq:{low:4},compressor:{enabled:true,ratio:5}});p.settings.parts[0].compressor=resolveCompressor({enabled:true,threshold:-48});p.registrations=[p.settings];p.playlist=[{name:'Mix',setup:p.settings}];
 p.sequencer.song.tracks[15].compressor=resolveCompressor({enabled:true,ratio:7});const archive=validateProject(JSON.parse(JSON.stringify(p)));assert.equal(archive.settings.parts[0].compressor.threshold,-48);assert.equal(archive.registrations[0].masterFX.eq.low,4);assert.equal(archive.playlist[0].setup.masterFX.compressor.ratio,5);assert.equal(archive.sequencer.song.tracks[15].compressor.ratio,7);assert.equal(archive.sequencer.song.tracks[0].compressor,undefined);
 const live=emptyProject().settings,recall=registrationRecall(live,archive.registrations[0],{enabled:true,categories:['mixer']});assert.deepEqual(recall.masterFX,defaultMasterFX());assert.equal(recall.parts[0].compressor,undefined);
 assert.deepEqual(sanitizeSong(newSong()).tracks,newSong().tracks)
});

test('legacy automatic makeup normalization follows the hard-knee full-scale ratio and neutral controls',()=>{assert.equal(automaticMakeupCompensation({ratio:1,threshold:-50}),1);assert.equal(automaticMakeupCompensation({threshold:0,ratio:20}),1);assert(Math.abs(automaticMakeupCompensation({threshold:-50,ratio:20,knee:0})-10**(-47.5*.6/20))<1e-9);assert(automaticMakeupCompensation({threshold:-50,ratio:20,knee:20})>automaticMakeupCompensation({threshold:-50,ratio:20,knee:0}));for(const threshold of [-60,-24,-5,0])for(const knee of [0,8,40])assert(Number.isFinite(automaticMakeupCompensation({threshold,knee,ratio:10}))) });
