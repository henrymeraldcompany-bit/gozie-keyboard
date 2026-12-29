import {test} from 'node:test';import assert from 'node:assert/strict';
import {encodePCM16,planAudioRender,WAV_SAMPLE_RATE,planStemArchive,stemArchiveInfo,storeZip,crc32,renderStemArchive} from '../src/wav.js';
import {newSong,PPQ} from '../src/sequencer.js';
function fixture(){const s=newSong('Original test');s.events=[{tick:0,length:480,note:60,velocity:100,channel:0,program:0},{tick:480,length:480,note:36,velocity:90,channel:9,program:0},{tick:960,length:480,note:64,velocity:127,channel:15,program:48}];s.tempos=[{tick:0,us:500000},{tick:480,us:1000000}];return s}
test('PCM16 writes interleaved stereo samples, correct RIFF sizes and clipped signed limits',()=>{const x=encodePCM16([Float32Array.from([1,-1,.5,NaN]),Float32Array.from([0,2,-.5,Infinity])]),d=new DataView(x.buffer);assert.equal(String.fromCharCode(...x.slice(0,4)),'RIFF');assert.equal(d.getUint16(22,true),2);assert.equal(d.getUint32(24,true),44100);assert.equal(d.getUint32(40,true),16);assert.equal(d.getUint32(4,true),52);assert.deepEqual(Array.from({length:8},(_,i)=>d.getInt16(44+i*2,true)),[32767,0,-32768,32767,16384,-16384,0,0])});
test('render plan honors tempo changes, preserves all track timings and notes',()=>{const p=planAudioRender(fixture());assert.equal(p.events.length,3);assert.equal(p.events[1].when,.55);assert.equal(p.events[1].duration,1);assert.equal(p.events[2].when,1.55);assert.equal(p.frames,Math.ceil(p.seconds*WAV_SAMPLE_RATE))});
test('mix honors solo/mute while isolated channel remains exportable with original alignment',()=>{const s=fixture();s.tracks[0].solo=true;s.tracks[15].muted=true;const mix=planAudioRender(s),stem=planAudioRender(s,15);assert.deepEqual(mix.events.map(x=>x.channel),[0]);assert.deepEqual(stem.events.map(x=>x.channel),[15]);assert.equal(stem.events[0].when,1.55);assert.equal(stem.frames,mix.frames);assert.equal(s.tracks[15].muted,true)});
test('invalid, empty, oversized and excessively long renders fail without allocation',()=>{assert.throws(()=>encodePCM16([new Float32Array(1),new Float32Array(2)]));assert.throws(()=>planAudioRender(newSong()));assert.throws(()=>planAudioRender(fixture(),16));const a=fixture();a.events[0].tick=PPQ*400;assert.throws(()=>planAudioRender(a),/3 minutes/);const b=fixture();b.events=Array.from({length:4001},()=>b.events[0]);assert.throws(()=>planAudioRender(b),/4,000 notes/)});

test('stem archive plan includes nonempty muted and soloed channels with one aligned frame count',()=>{
 const s=fixture();s.tracks[0].solo=true;s.tracks[15].muted=true;
 const p=planStemArchive(s);assert.deepEqual(p.channels,[0,9,15]);assert.equal(p.frames,planAudioRender(s,0).frames);assert.equal(p.bytesPerStem,44+p.frames*4);assert.equal(s.tracks[15].muted,true);
 const large=fixture();large.events=Array.from({length:16},(_,i)=>({...large.events[0],channel:i,tick:PPQ*100}));assert.throws(()=>planStemArchive(large),/64 MiB/);
 assert.throws(()=>planStemArchive(newSong()),/No notes/);assert.throws(()=>planStemArchive({...s,events:Array.from({length:4001},(_,i)=>({...s.events[0],id:i+1}))}),/4,000 total notes/);
});
test('store-only ZIP uses exact CRC32, offsets, names and central directory entries',async()=>{
 const text=new TextEncoder().encode('123456789');assert.equal(crc32(text),0xcbf43926);
 const zip=storeZip([{name:'CH01.wav',bytes:text},{name:'manifest.json',bytes:new Uint8Array([4,5,6])}]),d=new DataView(await zip.arrayBuffer()),arr=new Uint8Array(d.buffer),decoder=new TextDecoder();
 assert.equal(zip.type,'application/zip');const end=d.byteLength-22,central=d.getUint32(end+16,true);assert.equal(d.getUint32(end,true),0x06054b50);assert.equal(d.getUint16(end+10,true),2);assert.equal(central+d.getUint32(end+12,true),end);
 let at=central;for(const name of ['CH01.wav','manifest.json']){assert.equal(d.getUint32(at,true),0x02014b50);const n=d.getUint16(at+28,true),offset=d.getUint32(at+42,true),len=d.getUint32(at+24,true);assert.equal(decoder.decode(arr.slice(at+46,at+46+n)),name);assert.equal(d.getUint32(offset,true),0x04034b50);assert.equal(d.getUint16(offset+8,true),0);assert.equal(d.getUint32(at+16,true),crc32(arr.slice(offset+30+n,offset+30+n+len)));at+=46+n}assert.equal(at,end);
 assert.throws(()=>storeZip([{name:'../bad.wav',bytes:text}]));assert.throws(()=>storeZip([{name:'CH01.wav',bytes:text},{name:'CH01.wav',bytes:text}]));
});
test('cancelled stem archive refuses to render or return partial files',async()=>{await assert.rejects(()=>renderStemArchive(fixture(),{}, {cancelled:()=>true}),/canceled/)});

test('16-channel minute-long stem archive splits safely into 6, 6 and 4 with whole-song alignment',()=>{
 const s=newSong('Original minute');s.tempos=[{tick:0,us:500000},{tick:PPQ*60,us:1000000}];s.events=Array.from({length:16},(_,channel)=>({id:channel+1,tick:PPQ*89,length:PPQ,note:60,velocity:80,channel,program:0}));
 const info=stemArchiveInfo(s);assert.equal(info.capacity,6);assert.equal(info.frames,63*44100);assert.throws(()=>planStemArchive(s),/64 MiB/);
 const batches=[info.channels.slice(0,6),info.channels.slice(6,12),info.channels.slice(12)];for(const selected of batches){const plan=planStemArchive(s,selected);assert.deepEqual(plan.channels,selected);assert.equal(plan.frames,info.frames);assert(plan.estimatedBytes<=64*1024*1024);assert.equal(planAudioRender(s,selected[0]).events[0].when,59.05)}
 for(const choice of [[],[0,0],[16],info.channels.slice(0,7)])assert.throws(()=>planStemArchive(s,choice));
});
