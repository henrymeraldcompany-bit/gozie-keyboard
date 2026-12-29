// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=59,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=59','./src/app.js?v=59','./src/keyboard-effects.js?v=59','./src/held-arpeggiator.js?v=59','./src/recording-events.js?v=59','./src/music.js?v=59','./src/audio.js?v=59','./src/grand-piano.js?v=59','./src/expressive-instruments.js?v=59','./src/sustained-voices.js?v=59','./src/output-guard.js?v=59','./src/keybed-input.js?v=59','./src/sample-instruments.js?v=59','./src/sample-fingerprint.js?v=59','./src/multisample.js?v=59','./src/performance-expression.js?v=59','./src/dynamics-insert.js?v=59','./src/sequencer.js?v=59','./src/sequencer-ui.js?v=59','./src/wait-practice.js?v=59','./src/voice-editor.js?v=59','./src/physical-voices.js?v=59','./src/scale-tuning.js?v=59','./src/audio-decks.js?v=59','./src/audio-take.js?v=59','./src/wake-lock.js?v=59','./src/project.js?v=59','./src/wav.js?v=59','./src/chord-loop.js?v=59','./src/chord-fingering.js?v=59','./src/pads.js?v=59','./src/drums.js?v=59','./src/style-creator.js?v=59','./src/audio-style.js?v=59','./src/arranger-transition.js?v=59','./src/style-notes.js?v=59','./src/midi-phrase.js?v=59','./src/midi-routing.js?v=59','./src/midi-clock.js?v=59','./src/registration-memory.js?v=59','./src/setlists.js?v=59','./src/vocal.js?v=59','./src/vocal-fx-dsp.js?v=59','./src/vocal-fx-worklet.js?v=59','./src/score.js?v=59','./src/score-ui.js?v=59','./src/staff-score.js?v=59','./src/staff-ui.js?v=59','./src/user-styles.js?v=59','./src/ots.js?v=59','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"da6b78ff3492a3d8ef47eed5e649dd6be4f522f5e40f495f08de5343d9f242a9","./index.html":"da6b78ff3492a3d8ef47eed5e649dd6be4f522f5e40f495f08de5343d9f242a9","./style.css?v=59":"42fef57defd0cb0f8d0fede60c71749846f78f2e643de227a72a9d21ba82907b","./src/app.js?v=59":"64c27a8c0f10f3b83aea1ef3a556eaa087baea84af6e062365ce8108d9cad647","./src/keyboard-effects.js?v=59":"f57ebec5b7b67bbd6af40d9ac4ae6748059b377347a45d78f167080149868aee","./src/held-arpeggiator.js?v=59":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=59":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=59":"9ab6d421bc99b3521d92b7a54962bceb0f2e3d08613a7ed004db2bdfb2d1720a","./src/audio.js?v=59":"f67d8eca22f12b4be492539567262c8d22f72d5d82cc9247b739523dddd2262e","./src/grand-piano.js?v=59":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=59":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=59":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=59":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=59":"725dc24957e0ab66801fc629c6390340ed309b8bc91c391553979f940725ddcb","./src/sample-instruments.js?v=59":"137073c42f94bb7f689c89d38d33710de238b89c8c1f6c68d4c874ded88c118c","./src/sample-fingerprint.js?v=59":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=59":"803ab835724245fb6fcadcea1fb17990f1f49ac6cb01baf0c5aaf0a648b62dbf","./src/performance-expression.js?v=59":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=59":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=59":"33e2a6f1e5ba6a478756e7e618aae7bf56d9839efda50b7c41703678eb489abf","./src/sequencer-ui.js?v=59":"78bc23bdd220ee7af41e0a50246f99be1eae4a7b7c8b8b1bc22d8173a69c0788","./src/wait-practice.js?v=59":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=59":"5bd340692670a44471fac11642d0334cb02f4f2adfff214bac7fc1bb6dfd060b","./src/physical-voices.js?v=59":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=59":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=59":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=59":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=59":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=59":"8ef428cf64c892501a5e2d6c2c227261e416cf4046a28f1272c2d3ed1b35a79d","./src/wav.js?v=59":"36c70879b9630c25669da22b4447945be319b59052f3cd82a6705d350b9b5295","./src/chord-loop.js?v=59":"df89a9882bb3994b04096f991f32f983292da06f626df7464f3af0bd846f30ac","./src/chord-fingering.js?v=59":"6a9dc865b6afc5dc2b3583392f80a160081777ade4f654525bc8cc3e33d5f293","./src/pads.js?v=59":"4026b267804240cdabc84538ec92c8016d70b93a98d4f02331110e9359821af9","./src/drums.js?v=59":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=59":"961fde79be1ae73cebd7bfea5be4341c5530db0c42d81cb8223ede21a8df8e5e","./src/audio-style.js?v=59":"882de1ee66aa59de96eb025c28ab7a37ee666152751a99614c9ac15009498a00","./src/arranger-transition.js?v=59":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=59":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=59":"2f97b39d7cd3d82e1e4df27f411b6650d80908b558bb0cac9206d6b219fe22a3","./src/midi-routing.js?v=59":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=59":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=59":"ef70a063eff4a2df219cb99472d8cde91a059154bed050de87089a4d7f3afc38","./src/setlists.js?v=59":"5f4a6402ef55988ca38c37d6d84dbf36012c2741543dbe1c265fc2e2a3fa05be","./src/vocal.js?v=59":"00ffb0ac49eb8266dee3bbecba635c2127d3c994607c8e2c3a33c4baf36b7190","./src/vocal-fx-dsp.js?v=59":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=59":"f66614ecab339a93043c1168efb1729e563793ebcf8f11d1161e65b24c29198e","./src/score.js?v=59":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=59":"6d1efcb661455f6ff34d008bd74ab87d2354bc85d7a7a57de307fa71d950ca6d","./src/staff-score.js?v=59":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=59":"38a7b65eb94ce3a476925abfc5eb0ea17750d7109c247449f8d60c1f0d42aeea","./src/user-styles.js?v=59":"a3fad01982190f5f36628dacf27b187ea2b2e522e210cc66652d01873d309923","./src/ots.js?v=59":"f335aa2dafcef2347d4b3d0461ef58a2a5046bf9e5164109259097157e3cb1a7","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
