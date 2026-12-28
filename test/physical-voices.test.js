import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VOICES} from '../src/music.js';
import {physicalProfile,breathNoise} from '../src/physical-voices.js';
import {resolvePatch,addVoicePatch,importVoicePatch,voicePatchFile} from '../src/voice-editor.js';
import {newSong,sanitizeSong} from '../src/sequencer.js';
test('14 appended factory voices retain old IDs and have distinct physical profiles',()=>{
 assert.equal(VOICES[0].name,'Concert Piano');assert.equal(VOICES[31].name,'Air Bells');
 const legacyPhysical=VOICES.slice(32,46).map(v=>({42:VOICES[56],43:VOICES[59],44:VOICES[60]})[v.id]??v);const signatures=legacyPhysical.map(v=>JSON.stringify(physicalProfile(v.model,v.color,.75)));
 assert.equal(new Set(signatures).size,14);assert(VOICES.slice(32,46).every(v=>v.id>=32));assert.equal(physicalProfile('piano',0,1),null);assert.equal(VOICES[46].model,'piano');assert.equal(VOICES[46].name,'Classic Piano');
 for(const v of legacyPhysical){const p=physicalProfile(v.model,v.color,.75);assert(p.partials.every(x=>x.ratio>0&&x.level>0));assert(p.partials.reduce((n,x)=>n+x.level,0)<1.3)}
});
test('acoustic velocity darkens harmonics independently of level; articulation zero disables it',()=>{
 for(const model of ['modal','string','air']){const soft=physicalProfile(model,1,.15),hard=physicalProfile(model,1,1);assert(soft.partials.at(-1).level/soft.partials[0].level<hard.partials.at(-1).level/hard.partials[0].level);assert.deepEqual(physicalProfile(model,1,.15,0).partials,hard.partials)}
 assert(physicalProfile('rotary',2,.5).rotary);const n=breathNoise(16000);assert.equal(n.length,8000);assert.deepEqual(n,breathNoise(16000));assert(n.some(x=>x>.8)&&n.some(x=>x<-.8));
});
test('portable patch validates bounds and retains independent duplicate names',()=>{
 const entry={name:'My original',voice:45,patch:resolvePatch(45,{color:2,articulation:.4})},file=voicePatchFile(entry);
 const bank=importVoicePatch([entry],file);assert.equal(bank[1].name,'My original (2)');assert.deepEqual(bank[1].patch,entry.patch);bank[1].patch.color=1;assert.equal(entry.patch.color,2);
 const broken=structuredClone(file);broken.voice.patch.cutoff=99999;assert.throws(()=>importVoicePatch(bank,broken),/Invalid voice parameter/);assert.equal(bank.length,2);
 assert.throws(()=>importVoicePatch(bank,{...file,version:2}),/Invalid GOZIE voice/);assert.throws(()=>addVoicePatch(Array(32).fill(entry),entry),/full/);
});
test('new factory voice survives sequencer normalization',()=>{
 const song=newSong();song.tracks[0].voice=45;song.tracks[0].override=true;assert.equal(sanitizeSong(song).tracks[0].voice,45)
});
