import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LocalAudioDecks,defaultDeckPrefs,normalizeDeckPrefs,crossfadeGains,validLoop} from '../src/audio-decks.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
function rig(){
 const revoked=[],media=[],nodes=[];let timer=null,serial=0;
 const gain=()=>{const n={gain:{value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}},connect(){return this},disconnect(){this.disconnected=true}};nodes.push(n);return n};
 const synth={ctx:{currentTime:1,createGain:gain,createMediaElementSource:gain},liveMix:{},captureMix:{}};
 const deck=new LocalAudioDecks({synth,prefs:defaultDeckPrefs(),enableAudio:async()=>true,makeMedia:()=>{const m={duration:4,currentTime:0,preservesPitch:true,paused:true,play:async()=>{m.paused=false},pause:()=>{m.paused=true},load(){},removeAttribute(k){delete this[k]}};media.push(m);return m},createURL:()=>String(++serial),revokeURL:v=>revoked.push(v),setTimer:fn=>{timer=fn;return 1},clearTimer:()=>{timer=null}});
 return {deck,revoked,media,nodes,tick:()=>timer?.()};
}
test('equal power crossfade, bounded preferences and valid A/B ranges',()=>{
 assert.deepEqual(crossfadeGains(-1),[1,0]);assert.deepEqual(crossfadeGains(1),[0,1]);assert(Math.abs(crossfadeGains(0).reduce((s,v)=>s+v*v,0)-1)<1e-10);
 assert(validLoop(0,.2,2));assert(!validLoop(1,1.1,2));assert(!validLoop(-1,1,2));assert(!validLoop(0,3,2));
 assert.deepEqual(normalizeDeckPrefs({crossfade:100,decks:[{level:5,speed:.1,preserve:false,file:'x',armed:true}]}),{crossfade:1,decks:[{level:1,speed:.5,preserve:false},{level:.8,speed:1,preserve:true}]});
});
test('metadata without autoplay, independent playback, crossfade, record gating, loop seek and stop cleanup',async()=>{
 const r=rig(),d=r.deck;d.load(0,{size:100,name:'A.wav'});d.load(1,{size:100,name:'B.wav'});r.media.forEach(m=>m.onloadedmetadata());assert(r.media.every(m=>m.paused));
 await d.play(0);await d.play(1);assert(d.decks.every(x=>x.playing));assert.equal(d.decks[0].record.gain.value,0);
 d.setPrefs({...defaultDeckPrefs(),crossfade:-1});assert.equal(d.decks[1].mix.gain.value,0);assert(d.decks[0].mix.gain.value>.7);
 d.setArmed(0,true);assert.equal(d.decks[0].record.gain.value,0);d.setRecording(true);assert.equal(d.decks[0].record.gain.value,1);assert.equal(d.decks[1].record.gain.value,0);
 d.setLoop(0,.3,.8);d.toggleLoop(0);r.media[0].currentTime=.9;r.tick();assert.equal(r.media[0].currentTime,.3);
 d.pause(0);assert(!d.decks[0].playing);assert(d.decks[1].playing);d.stop(0);assert.equal(d.decks[0].media,null);assert.equal(d.decks[0].armed,false);assert.equal(d.decks[0].file.name,'A.wav');assert(r.revoked.includes('1'));await d.play(0);assert.equal(d.decks[0].url,'3');
 d.stopAll(true);assert(d.decks.every(x=>!x.file&&!x.url&&!x.playing));assert.deepEqual(r.revoked.sort(),['1','2','3']);assert(r.nodes.every(n=>n.disconnected));
});
test('cancelled pending play cannot recreate a URL or media route',async()=>{
 const r=rig(),d=r.deck;d.load(0,{size:100,name:'A.wav'});let resolve;d.enableAudio=()=>new Promise(r=>resolve=r);const play=d.play(0);d.stop(0);resolve(true);await play;assert.equal(d.decks[0].media,null);assert.equal(r.media.length,1);assert.equal(r.nodes.length,0);
});
test('legacy and registration safe preferences, no file or arm persistence',()=>{
 const p=emptyProject();delete p.settings.deckPrefs;assert.deepEqual(validateProject(p).settings.deckPrefs,defaultDeckPrefs());
 p.settings.deckPrefs={crossfade:-.5,decks:[{level:.6,speed:1.2,preserve:false,file:'private',armed:true}]};p.registrations=[p.settings];const a=validateProject(p);assert.equal(a.settings.deckPrefs.crossfade,-.5);assert(!Object.hasOwn(a.settings.deckPrefs.decks[0],'file'));assert(!Object.hasOwn(a.settings.deckPrefs.decks[0],'armed'));
 assert.deepEqual(registrationRecall(a.settings,{...a.settings,deckPrefs:defaultDeckPrefs()},{enabled:true,categories:['mixer']}).deckPrefs,a.settings.deckPrefs)
});
