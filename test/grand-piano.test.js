import {test} from 'node:test';
import assert from 'node:assert/strict';
import {grandPianoProfile,hammerNoise,pianoBodyProfile,pianoDamperProfile} from '../src/grand-piano.js';
import {VOICES} from '../src/music.js';
import {resolvePatch,voicePatchFile,importVoicePatch} from '../src/voice-editor.js';
test('original grand uses bounded harmonic strings with inharmonicity, register decay and velocity-dependent brightness',()=>{
 const low=grandPianoProfile(36,.85),mid=grandPianoProfile(60,.85),high=grandPianoProfile(84,.85),soft=grandPianoProfile(60,.25);
 assert.equal(VOICES[0].model,'grand');assert.equal(VOICES[46].model,'piano');assert.equal(resolvePatch(0,{model:'piano'}).model,'piano');for(const x of [low,mid,high,soft]){assert(x.partials.length<=8&&x.partials.length>=3);assert(x.partials.every(p=>p.ratio>0&&p.level>0&&p.decay>0&&p.body>0&&p.body<1&&p.strikeFall>0));assert.equal(x.partials[0].ratio,1);assert(x.partials[1].ratio>2);assert(x.partials.reduce((n,p)=>n+p.level,0)<1.4)}
 assert(low.partials[0].decay>mid.partials[0].decay&&mid.partials[0].decay>high.partials[0].decay);assert(low.inharmonicity<high.inharmonicity);assert(mid.partials[4].level/mid.partials[0].level>2*soft.partials[4].level/soft.partials[0].level);assert(mid.hammer>soft.hammer);assert(mid.hammerHz>soft.hammerHz);assert(mid.partials[4].decay<mid.partials[0].decay);
 assert.deepEqual(grandPianoProfile(60,.25,0).partials.map(p=>p.level),grandPianoProfile(60,.85,0).partials.map(p=>p.level));
 const sr=8000,p=grandPianoProfile(100,.85,1,0,sr,2637);assert(p.partials.every(n=>n.ratio*2637<sr*.44),'no aliased upper partials');const noise=hammerNoise(22050);assert.equal(noise.length,1102);assert.equal(noise[0],0);assert(noise.some(x=>x>.25)&&noise.some(x=>x<-.25));assert.deepEqual(noise,hammerNoise(22050));
});
test('new and classic piano models both preserve their explicit portable voice patches',()=>{
 for(const id of [0,46]){const patch=resolvePatch(id),file=voicePatchFile({name:'Original '+id,voice:id,patch});assert.deepEqual(importVoicePatch([],file)[0].patch,patch)}
});

test('optional original piano body and damper profiles are bounded, neutral by default, backward-compatible',()=>{
 const p=pianoBodyProfile(60,.85,1,.28,44100,261.63);assert.equal(p.length,3);assert(p.every(x=>x.q>1&&x.q<=180&&x.hz<44100*.4));assert(p[0].level>p[1].level&&p[0].seconds>p[1].seconds);assert.deepEqual(pianoBodyProfile(60,.85,0,.28,44100,261.63),[]);assert(pianoBodyProfile(108,.85,1,.28,8000,4186).length===0);assert(pianoDamperProfile(60,.8,1,44100).level>pianoDamperProfile(60,.2,1,44100).level);
 const factory=resolvePatch(0);assert.equal(factory.pianoBody,0);assert.equal(factory.pianoDamper,0);const old=voicePatchFile({name:'Old factory',voice:0,patch:factory});for(const key of ['pianoBody','pianoBodyDecay','pianoDamper'])delete old.voice.patch[key];assert.deepEqual(importVoicePatch([],old)[0].patch,factory);old.voice.patch.pianoDamper=2;assert.throws(()=>importVoicePatch([],old),/Invalid voice parameter/);
});
