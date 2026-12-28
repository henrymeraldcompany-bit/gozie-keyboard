import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SessionAudioRecorder,MAX_TAKE_BYTES,takeFilename,probePartialTake} from '../src/audio-take.js';
const blob=(s,type='audio/wav')=>new Blob([s],{type});
function rig(options={}){
 const records=[],downloaded=[],revoked=[],routes=[],notices=[],tasks=new Map();let serial=0;
 const makeRecorder=()=>{const r={state:'inactive',mimeType:'audio/wav',start(ms){assert.equal(ms,1000);r.state='recording'},stop(){r.state='inactive'},chunk(b){r.ondataavailable?.({data:b})},finish(){r.state='inactive';r.onstop?.()},error(){r.state='inactive';r.onerror?.({error:new Error('fixture')})}};records.push(r);return r};
 const recorder=new SessionAudioRecorder({makeRecorder,onRecording:o=>routes.push(o),onNotice:n=>notices.push(n),probe:async()=>true,createURL:b=>'blob:'+ ++serial,revokeURL:u=>revoked.push(u),clickDownload:(url,name)=>downloaded.push({url,name}),setTimer:(f,ms)=>{const id=++serial;tasks.set(id,{f,ms});return id},clearTimer:id=>tasks.delete(id),...options});
 const flush=async()=>{for(let i=0;i<3;i++)await Promise.resolve()};return {recorder,records,downloaded,revoked,routes,notices,tasks,flush};
}
test('completed take survives canceled download and retry; one session-only copy, discard revokes all URLs',async()=>{
 const r=rig(),d=r.recorder;assert(d.start({}));const rec=r.records[0];rec.chunk(blob('original'));assert(d.stop());rec.chunk(blob('final'));rec.finish();await r.flush();assert.equal(d.retained.blob.size,13);assert.equal(await d.retained.blob.text(),'originalfinal');assert.equal(d.retained.partial,false);assert.equal(r.downloaded[0].name,'GOZIE-performance.wav');
 assert(d.downloadAgain());assert.equal(r.downloaded.length,2);assert(d.discard());assert.equal(d.retained,null);assert.equal(r.revoked.length,2);assert(!d.downloadAgain());assert.equal(r.routes.at(-1),false)
});
test('error waits for final data and stop, then offers only verified partial with distinct filename',async()=>{
 const r=rig(),d=r.recorder;d.start({});const rec=r.records[0];rec.chunk(blob('first'));rec.error();assert(d.busy);assert(!d.recording);assert.match(d.status,/waiting for final data/);rec.chunk(blob('last'));rec.finish();await r.flush();assert.equal(await d.retained.blob.text(),'firstlast');assert(d.retained.partial);assert.equal(r.downloaded.length,0);d.downloadAgain();assert.equal(r.downloaded[0].name,'GOZIE-performance-partial.wav');
});
test('unverified interrupted or empty new capture does not replace the earlier usable copy',async()=>{
 const r=rig({probe:async()=>false}),d=r.recorder;d.start({});r.records[0].chunk(blob('old'));d.stop();r.records[0].finish();await r.flush();const previous=d.retained;
 d.start({});r.records[1].error();r.records[1].chunk(blob('invalid'));r.records[1].finish();await r.flush();assert.equal(d.retained,previous);assert.match(d.status,/could not be verified/);
 d.start({});d.stop();r.records[2].finish();await r.flush();assert.equal(d.retained,previous);assert.match(d.status,/No audio data/)
});
test('bounded capture, missing-stop watchdog and teardown cancel in-flight recovery',async()=>{
 assert.equal(MAX_TAKE_BYTES,32*1024*1024);const r=rig({maxBytes:8}),d=r.recorder;d.start({});r.records[0].chunk(blob('small'));r.records[0].chunk(blob('overflow'));assert.equal(d.active.size,5);assert.match(d.status,/interrupted/);
 const watchdog=[...r.tasks.values()].find(x=>x.ms===3500);watchdog.f();await r.flush();assert(d.retained.partial);assert.equal(d.retained.blob.size,5);
 let resolve;d.probe=()=>new Promise(x=>resolve=x);d.start({});r.records[1].error();r.records[1].chunk(blob('data'));r.records[1].finish();assert.match(d.status,/Checking/);d.teardown();resolve(true);await r.flush();assert.equal(d.retained,null);assert.equal(d.active,null);assert.equal(r.tasks.size,0)
});
test('local partial metadata probe aborts and revokes its temporary URL, never autoplays',async()=>{
 const urls=[],m={readyState:0,duration:0,pause(){},removeAttribute(k){delete this[k]},load(){}};
 const ctrl=new AbortController(),p=probePartialTake(blob('data'),{signal:ctrl.signal,makeMedia:()=>m,createURL:()=> 'blob:probe',revokeURL:u=>urls.push(u)});assert.equal(m.autoplay,false);ctrl.abort();assert.equal(await p,false);assert.deepEqual(urls,['blob:probe']);assert.equal(m.src,undefined);
 const q=probePartialTake(blob('data'),{makeMedia:()=>m,createURL:()=> 'blob:ok',revokeURL:u=>urls.push(u)});m.readyState=1;m.duration=1;m.onloadedmetadata();assert.equal(await q,true);assert.equal(urls.at(-1),'blob:ok');
 assert.equal(takeFilename('audio/mp4',true),'GOZIE-performance-partial.m4a')
});

test('explicit live-context interruption disarms capture and retains only verified partial; never auto-downloads/restarts',async()=>{
 const r=rig(),d=r.recorder;assert.equal(d.interruptCapture('Audio suspended'),false);assert(d.start({}));const rec=r.records[0];rec.chunk(blob('captured before suspend'));assert(d.interruptCapture('Live audio context suspended'));assert(!d.recording);assert.equal(r.routes.at(-1),false);rec.chunk(blob('final data'));rec.finish();await r.flush();assert.equal(d.active,null);assert.equal(d.retained.reason,'Live audio context suspended');assert(d.retained.partial);assert.equal(r.downloaded.length,0);assert.equal(r.records.length,1);assert(d.downloadAgain());assert.equal(r.downloaded[0].name,'GOZIE-performance-partial.wav');
});
