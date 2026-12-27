import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolvePatch,resolveMix,normalizePatchBank} from '../src/voice-editor.js';
import {VOICES} from '../src/music.js';
test('factory defaults preserve each voice envelope and engine',()=>{
 for(const v of VOICES){const p=resolvePatch(v.id);for(const k of ['attack','decay','sustain','release','model','color'])assert.equal(p[k],v[k]);assert.equal(p.cutoff,18000)}
});
test('custom voice validates models, oscillator shapes, finite bounds and FM/vibrato controls',()=>{
 const p=resolvePatch(3,{model:'custom',wave:'sawtooth',wave2:'bogus',cutoff:1,release:900,fmRatio:4,fmIndex:0,vibrato:25,vibratoRate:NaN,attack:'2'});
 assert.equal(p.model,'custom');assert.equal(p.wave,'sawtooth');assert.equal(p.wave2,'sine');assert.equal(p.cutoff,80);assert.equal(p.release,4);assert.equal(p.fmRatio,4);assert.equal(p.fmIndex,0);assert.equal(p.vibrato,25);assert.equal(p.vibratoRate,5);assert.equal(p.attack,VOICES[3].attack);
});
test('mix sanitizes malformed settings while preserving neutral old projects',()=>{
 assert.deepEqual(resolveMix(),{low:0,mid:0,high:0,reverbSend:1,delaySend:1});
 assert.deepEqual(resolveMix({low:-99,mid:5,high:Infinity,reverbSend:0,delaySend:2}),{low:-15,mid:5,high:0,reverbSend:0,delaySend:1});
});
test('user patch bank rejects invalid entries and produces independent sanitized copies',()=>{
 const patch={model:'custom',cutoff:700};
 const bank=normalizePatchBank([{name:' Test ',voice:1,patch},{name:'',voice:2},{name:'Bad',voice:999}]);
 assert.equal(bank.length,1);assert.equal(bank[0].name,'Test');assert.equal(bank[0].patch.cutoff,700);patch.cutoff=1000;assert.equal(bank[0].patch.cutoff,700);
});
