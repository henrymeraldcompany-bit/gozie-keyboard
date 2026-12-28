import test from 'node:test';
import assert from 'node:assert/strict';
import {instrumentProfile,EXPRESSIVE_MODELS} from '../src/expressive-instruments.js';
import {VOICES,defaultState} from '../src/music.js';
import {resolvePatch,voicePatchFile,importVoicePatch} from '../src/voice-editor.js';
import {gmVoice,voiceProgram,newSong} from '../src/sequencer.js';
import {planAudioRender} from '../src/wav.js';
test('expressive models are bounded, pitched, velocity-dependent and register-specific',()=>{
 for(const model of EXPRESSIVE_MODELS){const lo=instrumentProfile(model,36,.85),hi=instrumentProfile(model,84,.85),soft=instrumentProfile(model,60,.25),hard=instrumentProfile(model,60,.85),neutralSoft=instrumentProfile(model,60,.25,0),neutralHard=instrumentProfile(model,60,.85,0);
 for(const p of [lo,hi,soft,hard]){assert(p.partials.length>=4&&p.partials.length<=8);assert.equal(p.partials[0].ratio,1);assert(p.partials.reduce((n,x)=>n+x.level,0)<1.31);assert(p.partials.every(x=>x.ratio>=1&&x.level>0&&x.decay>0&&x.fall>0&&x.body>0&&x.body<=1));assert(p.noise>0&&p.noiseSeconds<.05)}
 const bright=p=>p.partials.slice(1).reduce((n,x)=>n+x.level*x.level,0)/p.partials[0].level**2;
 assert(bright(hard)>bright(soft)*1.3,model+' harder excitation changes normalized spectrum');assert(hard.noise>soft.noise);assert(lo.partials[0].decay>hi.partials[0].decay*1.6);assert.equal(bright(neutralSoft),bright(neutralHard),'articulation zero disables spectral velocity difference');
 assert(instrumentProfile(model,127,.85).partials.every(x=>x.ratio*440*2**((127-69)/12)<44100*.44))}
 assert.equal(instrumentProfile('bass',60,.6),null)
});
test('classic presets retain old model and exact envelope, while saved full edits round-trip',()=>{
 const triples=[[3,47,'tine','fm',[.015,.65,.25,.3]],[9,48,'steel','pluck',[.005,.24,.14,.18]],[12,49,'fingerbass','bass',[.008,.25,.5,.12]]];
 for(const [id,classic,model,old,adsr] of triples){assert.equal(VOICES[id].model,model);const c=resolvePatch(classic);assert.equal(c.model,old);assert.deepEqual([c.attack,c.decay,c.sustain,c.release],adsr);const legacy={...c,model:old};assert.equal(resolvePatch(id,legacy).model,old);assert.deepEqual(importVoicePatch([],voicePatchFile({name:'Original',voice:id,patch:legacy}))[0].patch,resolvePatch(id,legacy));assert.equal(voiceProgram(id),voiceProgram(classic))}
 assert.equal(defaultState().parts[3].voice,9);assert.equal(defaultState().parts[5].voice,12)
});
test('only five exact GM programs change renderer family; correct export identity and explicit override preserved',()=>{
 const old=p=>[0,3,28,6,9,11,12,15,15,17,18,22,20,26,24,31][Math.floor(p/8)],special={4:3,24:9,33:12,68:44,71:43};
 for(let p=0;p<128;p++)assert.equal(gmVoice(p),special[p]??old(p));
 for(const [p,id,classic] of [[4,3,47],[24,9,48],[33,12,49],[68,44,60],[71,43,59]]){assert.equal(voiceProgram(id),p);assert.equal(voiceProgram(classic),p);const song=newSong();song.events=[{id:1,tick:0,length:480,note:60,velocity:80,channel:0,program:p}];song.tracks[0].program=p;assert.equal(planAudioRender(song).events[0].voice,id);song.tracks[0].override=true;song.tracks[0].voice=classic;assert.equal(planAudioRender(song).events[0].voice,classic)}
});
