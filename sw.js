// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=50,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=50','./src/app.js?v=50','./src/keyboard-effects.js?v=50','./src/held-arpeggiator.js?v=50','./src/recording-events.js?v=50','./src/music.js?v=50','./src/audio.js?v=50','./src/grand-piano.js?v=50','./src/expressive-instruments.js?v=50','./src/sustained-voices.js?v=50','./src/output-guard.js?v=50','./src/keybed-input.js?v=50','./src/sample-instruments.js?v=50','./src/sample-fingerprint.js?v=50','./src/multisample.js?v=50','./src/performance-expression.js?v=50','./src/dynamics-insert.js?v=50','./src/sequencer.js?v=50','./src/sequencer-ui.js?v=50','./src/wait-practice.js?v=50','./src/voice-editor.js?v=50','./src/physical-voices.js?v=50','./src/scale-tuning.js?v=50','./src/audio-decks.js?v=50','./src/audio-take.js?v=50','./src/wake-lock.js?v=50','./src/project.js?v=50','./src/wav.js?v=50','./src/chord-loop.js?v=50','./src/chord-fingering.js?v=50','./src/pads.js?v=50','./src/drums.js?v=50','./src/style-creator.js?v=50','./src/audio-style.js?v=50','./src/arranger-transition.js?v=50','./src/style-notes.js?v=50','./src/midi-phrase.js?v=50','./src/midi-routing.js?v=50','./src/midi-clock.js?v=50','./src/registration-memory.js?v=50','./src/setlists.js?v=50','./src/vocal.js?v=50','./src/vocal-fx-dsp.js?v=50','./src/vocal-fx-worklet.js?v=50','./src/score.js?v=50','./src/score-ui.js?v=50','./src/staff-score.js?v=50','./src/staff-ui.js?v=50','./src/user-styles.js?v=50','./src/ots.js?v=50','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"ebe9e8cbc0defddcd08067c04b8d682d7a5dc7a776dc882043cec06273262010","./index.html":"ebe9e8cbc0defddcd08067c04b8d682d7a5dc7a776dc882043cec06273262010","./style.css?v=50":"33c594f76eef04b5d126d4c2367119ce043ddbd7843afe5e3c9fff618847f7ea","./src/app.js?v=50":"47deb952f1438b2751a60c021676c0fb35088c89b7555e4474f78c02ca7593fd","./src/keyboard-effects.js?v=50":"1ddf13bdf21d879c57de2641ce00e9aa768736573bc0afcd7c0774c8e0637082","./src/held-arpeggiator.js?v=50":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=50":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=50":"ff059994654d9fe45930f68c6f02393565c74dfc63a1b1da773a80fa85c4ceee","./src/audio.js?v=50":"d762e4f6a309fb47adbe110365c299c24c7f86c1f21395cb786a437a6af17d54","./src/grand-piano.js?v=50":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=50":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=50":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=50":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=50":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=50":"51d789dcea549dd3ee3871fe046dd584dcdc04d71b16aaf3d3872dea20744904","./src/sample-fingerprint.js?v=50":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=50":"ab3e415762588e36f55804569056eaac4d252e69097dfd37201d2d8da79d3646","./src/performance-expression.js?v=50":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=50":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=50":"e427bea1d679261fb9b5e4ac5c4b74d5b121df62ef62d45a6b840a09263d4ac5","./src/sequencer-ui.js?v=50":"6a956ac765bcf657bf3a67398a0ef83fc1fb69c2a8ea5fdda6ffa653bcb9660d","./src/wait-practice.js?v=50":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=50":"37f9c53186f66c0a5d3d49811278a6572992dc20c1f298a61746f12e757e3ffc","./src/physical-voices.js?v=50":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=50":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=50":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=50":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=50":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=50":"a6799bd3256eb79f303130b897d798bbee58773414bbd846678e2e4516756738","./src/wav.js?v=50":"2a314871942c7262b3ceef931a68afd9c7a1a15064e0deff4a623ca5008c6fdc","./src/chord-loop.js?v=50":"aeb4abbf438798f6e251e7aed83692c98b6e6a81b0f226bb30e4037b01b3ad9b","./src/chord-fingering.js?v=50":"f6cdf70e51b50a56a5116ea352d2ee40fe2147b1c6a6e60d664901da891f1eb7","./src/pads.js?v=50":"eb0673e153be120b7a8246bdde9d198dc1650b061917ebfc0deb5c76ed5e4052","./src/drums.js?v=50":"3b510c39328f1508db59c4ba51bfb31ca5b40a9f1ba17f8bf5b5f3d90bcca7c8","./src/style-creator.js?v=50":"63175f098dfd7a97091741c198296604d1f35f778788ccdf5178bdb02bed3ad7","./src/audio-style.js?v=50":"88ece508dd81e31c259dcdf3ac8b82c142b67bfbb807de7bef25f205358e3911","./src/arranger-transition.js?v=50":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=50":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=50":"4dffe182c8a7f88adc64ff14b544e11fd2e2a5510dfcb8dafe4a98509bf17cb0","./src/midi-routing.js?v=50":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=50":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=50":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=50":"202c786dee3890b4f6ef34ac2528c4c5aa06b465cdd70279bfe737e7f7fe049b","./src/vocal.js?v=50":"714eefe55b695efcccd20d0c59cb392e2c913d5683ee5f40d6579fb507869f95","./src/vocal-fx-dsp.js?v=50":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=50":"50ebf08410103d5d0831499e973c3f914134810a9c5d9df590c9ddc7ae65b567","./src/score.js?v=50":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=50":"6ce31e701c1277f05a75ef5db8d7db28b518081b2a0d2130fecf55a4093bc0b0","./src/staff-score.js?v=50":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=50":"428fe2a7c64c4e70992a5d2fd7d2ad51d5be3c8bf264bfb46e08186bcf4f62b9","./src/user-styles.js?v=50":"c6cdb78b7fe363e81654e9cfd83668318abe23827c8cbdbd5f74d595720de823","./src/ots.js?v=50":"0ebaf2da3fd4cc8d1dcf5d0cc2e1a8548b7da191938efd3175ab3184f732f132","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
const MANIFEST='./__gozie-release-manifest__';
const scope=new URL(self.registration.scope);
const inScope=url=>{try{const u=new URL(url);return u.origin===scope.origin&&u.pathname.startsWith(scope.pathname)}catch{return false}};
const validVersion=v=>Number.isInteger(v)&&v>0&&v<=VERSION;
const cacheName=v=>PREFIX+'v'+v;
const metadataURL=v=>new URL(MANIFEST+'?v='+v,scope).href;
const hex=buffer=>Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('');
// Only known old release lists are trusted when they predate the manifest.
const LEGACY45_FILES=['./','./index.html','./style.css?v=45','./src/app.js?v=45','./src/keyboard-effects.js?v=45','./src/recording-events.js?v=45','./src/music.js?v=45','./src/audio.js?v=45','./src/grand-piano.js?v=45','./src/expressive-instruments.js?v=45','./src/output-guard.js?v=45','./src/keybed-input.js?v=45','./src/sample-instruments.js?v=45','./src/sample-fingerprint.js?v=45','./src/multisample.js?v=45','./src/performance-expression.js?v=45','./src/dynamics-insert.js?v=45','./src/sequencer.js?v=45','./src/sequencer-ui.js?v=45','./src/wait-practice.js?v=45','./src/voice-editor.js?v=45','./src/physical-voices.js?v=45','./src/scale-tuning.js?v=45','./src/audio-decks.js?v=45','./src/audio-take.js?v=45','./src/wake-lock.js?v=45','./src/project.js?v=45','./src/wav.js?v=45','./src/chord-loop.js?v=45','./src/chord-fingering.js?v=45','./src/pads.js?v=45','./src/drums.js?v=45','./src/style-creator.js?v=45','./src/audio-style.js?v=45','./src/arranger-transition.js?v=45','./src/style-notes.js?v=45','./src/midi-phrase.js?v=45','./src/midi-routing.js?v=45','./src/midi-clock.js?v=45','./src/registration-memory.js?v=45','./src/setlists.js?v=45','./src/vocal.js?v=45','./src/vocal-fx-dsp.js?v=45','./src/vocal-fx-worklet.js?v=45','./src/score.js?v=45','./src/score-ui.js?v=45','./src/user-styles.js?v=45','./src/ots.js?v=45','./icon.svg','./manifest.webmanifest'];
const legacyFiles=v=>[44,45].includes(v)?LEGACY45_FILES.filter(f=>v===45||!f.includes('/expressive-instruments.js')&&!f.includes('/output-guard.js')).map(f=>f.replace('?v=45','?v='+v)):null;
const reports=new Map(),assetUse=new Map();
let pruneWork=null;
async function readyVersion(v){
 if(!validVersion(v)||!(await caches.has(cacheName(v))))return false;
 const c=await caches.open(cacheName(v));let list=v===VERSION?FILES:null;
 if(!list){
  const meta=await c.match(metadataURL(v));
  if(meta){try{const x=await meta.json();if(x.version===v&&Array.isArray(x.files)&&x.files.length>0&&x.files.length<200&&x.files.every(f=>typeof f==='string'&&inScope(new URL(f,scope).href)&&(!f.includes('?v=')||f.endsWith('?v='+v))))list=x.files}catch{}}
  if(!list)list=legacyFiles(v);
 }
 if(!list)return false;
 const shell=await c.match('./index.html');if(!shell)return false;
 const html=await shell.text();if(!html.includes('v0.'+v)||!html.includes('app.js?v='+v))return false;
 return (await Promise.all(list.map(f=>c.match(f)))).every(Boolean);
}
async function installRelease(){
 // Fetch/verify before committing ANY file. A failed or mixed-version
 // deployment cannot replace the active worker.
 const records=await Promise.all(FILES.map(async file=>{
  const url=new URL(file,scope).href,response=await fetch(url,{cache:'no-store',credentials:'same-origin'});
  if(!response.ok||response.redirected||!HASHES[file])throw Error('Release resource unavailable: '+file);
  if(hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))!==HASHES[file])throw Error('Release integrity mismatch: '+file);
  return [url,response]
 }));
 const existed=await caches.has(CACHE),c=await caches.open(CACHE);
 try{
  const writes=await Promise.allSettled(records.map(([url,response])=>c.put(url,response)));
  if(writes.some(x=>x.status==='rejected'))throw Error('Release cache incomplete');
  await c.put(metadataURL(VERSION),new Response(JSON.stringify({version:VERSION,files:FILES}),{headers:{'Content-Type':'application/json'}}));
  if(!await readyVersion(VERSION))throw Error('Release cache incomplete');
 }catch(error){if(!existed)await caches.delete(CACHE);throw error}
 await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(installRelease()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Any unknown in-scope client, including after worker restart, prevents
// pruning. Keep current/nearest previous caches and every revision used
// by a live reported client. Other scopes are untouched.
async function prune(){
 const clients=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>inScope(c.url)),ids=new Set(clients.map(c=>c.id));
 for(const id of reports.keys())if(!ids.has(id))reports.delete(id);
 for(const id of assetUse.keys())if(!ids.has(id))assetUse.delete(id);
 if(clients.some(c=>!reports.has(c.id)))return;
 const keys=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&/^v\d+$/.test(k.slice(PREFIX.length)));
 const keep=new Set([VERSION,...reports.values()]);
 for(const [id,versions] of assetUse)if(ids.has(id))for(const v of versions)keep.add(v);
 const previous=keys.map(k=>Number(k.slice(PREFIX.length+1))).filter(v=>v<VERSION).sort((a,b)=>b-a)[0];if(previous)keep.add(previous);
 for(const key of keys){const v=Number(key.slice(PREFIX.length+1));if(v>=VERSION||keep.has(v))continue;
  // Re-check membership immediately before each deletion (an unknown
  // client may have navigated while the asynchronous cache list was read).
  const live=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>inScope(c.url));
  if(live.some(c=>!reports.has(c.id)||reports.get(c.id)===v||assetUse.get(c.id)?.has(v)))return;
  await caches.delete(key)
 }
}
function requestPrune(){if(!pruneWork)pruneWork=prune().catch(()=>{}).finally(()=>{pruneWork=null});return pruneWork}
const unavailable=()=>new Response('Exact GOZIE release resource is unavailable. Reopen when the update is ready.',{status:503,statusText:'Release unavailable',headers:{'Content-Type':'text/plain'}});
async function cached(v,path){if(!validVersion(v)||!await caches.has(cacheName(v)))return null;return (await caches.open(cacheName(v))).match(path)}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||!inScope(u.href))return;
 if(e.request.mode==='navigate'){
  // The active worker's exact shell, even while server deployment changes.
  e.respondWith(cached(VERSION,'./index.html').then(r=>r||unavailable()));return
 }
 const requested=u.searchParams.get('v');
 if(requested!==null){
  const v=Number(requested);
  if(e.clientId&&validVersion(v)){const set=assetUse.get(e.clientId)||new Set();set.add(v);assetUse.set(e.clientId,set)}
  e.respondWith(cached(v,e.request).then(r=>r||unavailable()));return
 }
 // Unguarded network fallback only for unrelated, unversioned resources.
 // The only unversioned app resources are the shell/icon/manifest.
 const rel=u.pathname.slice(scope.pathname.length);
 if(['','index.html','icon.svg','manifest.webmanifest'].includes(rel)){
  const v=reports.get(e.clientId)||VERSION;e.respondWith(cached(v,e.request).then(r=>r||unavailable()));return
 }
});
self.addEventListener('message',e=>{
 if(e.data?.type!=='CHECK_OFFLINE'||!e.ports[0])return;
 const v=e.data.version,source=e.source;
 if(!validVersion(v)||source?.type!=='window'||!inScope(source.url)){
  e.ports[0].postMessage({ready:false,version:null,activeVersion:VERSION,activeReady:false,updateAvailable:false});return
 }
 reports.set(source.id,v);
 e.waitUntil((async()=>{let ready=false,activeReady=false;
  try{[ready,activeReady]=await Promise.all([readyVersion(v),readyVersion(VERSION)])}catch{}
  e.ports[0].postMessage({ready,version:v,activeVersion:VERSION,activeReady,updateAvailable:activeReady&&VERSION>v});
  await requestPrune()
 })())
});
