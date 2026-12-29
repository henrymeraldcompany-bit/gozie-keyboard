// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=66,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=66','./src/app.js?v=66','./src/keyboard-effects.js?v=66','./src/held-arpeggiator.js?v=66','./src/recording-events.js?v=66','./src/music.js?v=66','./src/audio.js?v=66','./src/grand-piano.js?v=66','./src/expressive-instruments.js?v=66','./src/sustained-voices.js?v=66','./src/output-guard.js?v=66','./src/keybed-input.js?v=66','./src/sample-instruments.js?v=66','./src/sample-fingerprint.js?v=66','./src/multisample.js?v=66','./src/performance-expression.js?v=66','./src/dynamics-insert.js?v=66','./src/sequencer.js?v=66','./src/sequencer-ui.js?v=66','./src/wait-practice.js?v=66','./src/voice-editor.js?v=66','./src/physical-voices.js?v=66','./src/scale-tuning.js?v=66','./src/audio-decks.js?v=66','./src/audio-take.js?v=66','./src/wake-lock.js?v=66','./src/project.js?v=66','./src/wav.js?v=66','./src/chord-loop.js?v=66','./src/chord-fingering.js?v=66','./src/pads.js?v=66','./src/drums.js?v=66','./src/style-creator.js?v=66','./src/audio-style.js?v=66','./src/arranger-transition.js?v=66','./src/style-notes.js?v=66','./src/midi-phrase.js?v=66','./src/midi-routing.js?v=66','./src/midi-clock.js?v=66','./src/registration-memory.js?v=66','./src/setlists.js?v=66','./src/vocal.js?v=66','./src/vocal-fx-dsp.js?v=66','./src/vocal-fx-worklet.js?v=66','./src/score.js?v=66','./src/score-ui.js?v=66','./src/staff-score.js?v=66','./src/staff-ui.js?v=66','./src/user-styles.js?v=66','./src/ots.js?v=66','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"fceab2bf41f5d5373c8f8939e6754e86870323eee0e8b46c167afa29f61471ac","./index.html":"fceab2bf41f5d5373c8f8939e6754e86870323eee0e8b46c167afa29f61471ac","./style.css?v=66":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=66":"dccb8a200f46e86c45b11da4f628e479481f8c05f5fed7571743510015d3ace9","./src/keyboard-effects.js?v=66":"5122e7ff9e8b228e4ef78bb795e04c14576fd483fd3b056e696934f68db5e2eb","./src/held-arpeggiator.js?v=66":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=66":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=66":"646ba9c14d138dfcab4b79ff72bddb3ebf8d75609a9a4a4079057a673e8bed12","./src/audio.js?v=66":"26645b8f0259f59b1095027054513bfc4e9fee6b68772dce80435158591957ac","./src/grand-piano.js?v=66":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=66":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=66":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=66":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=66":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=66":"29b17fa33d058892bbd4fdc436e41425ae59af98cd2d86f80c007bcdd09e8afc","./src/sample-fingerprint.js?v=66":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=66":"3e9e2e31bf52c3db2351d899862cf3623173a8fb5f6d35abe2ff545fd8cdb179","./src/performance-expression.js?v=66":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=66":"8a142c5da9cf0a1a5c0f30e46f85de6ab5ff09806532a6a2d7a22d403b028384","./src/sequencer.js?v=66":"b3539421c38d343d9fb50e82fcb4ccb18a6ff7b52ad73a447af698505deafe0f","./src/sequencer-ui.js?v=66":"e975c8b9ea90910df41f6f3ab5f11194724a0c16893516fc49c69f1bcd6d8b39","./src/wait-practice.js?v=66":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=66":"ec58471a1ff1f4aea3a61a15672387dc7309d8f7004f5e5816f4e3b04f236aa7","./src/physical-voices.js?v=66":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=66":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=66":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=66":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=66":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=66":"2b1f11cd16a2da206eef8f163aa132f01d1ba6a7e81b54833b6451d940f95eb2","./src/wav.js?v=66":"3f174bfc20a5ce2c11fdb9e5404dbc90fb124d3ac8f84bb60ce95822e5ef860b","./src/chord-loop.js?v=66":"1e565b72c3dca2ba740630a23e386d2788cff28be6646883581423ba7bab06be","./src/chord-fingering.js?v=66":"a1dcb1f35261facb7f83d55d08e2944773ebaacf4821f4588566a158d2eb53d3","./src/pads.js?v=66":"9e8892a2077595c6c27fcc45a76971d10cc87897b7595abaaea74b12f274d5b9","./src/drums.js?v=66":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=66":"3f0a50286f41d020749f82534a6ede0e43ca6090d59b78edff9d427b005d152c","./src/audio-style.js?v=66":"2e2a0d2ec5a7b9b858a5b5ad26053c6138bfb72ce06b0f8d00c8cc87f95a37a1","./src/arranger-transition.js?v=66":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=66":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=66":"06d1ebded5bb2591e446a1bbebf82d05c4276253993d9fdbbd986c70ad87c4d3","./src/midi-routing.js?v=66":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=66":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=66":"9b620cb784ad14960f8ee4d48fac2461f29705af703ccbf93c209a2d0ca61ad9","./src/setlists.js?v=66":"71e4a9c66af6a81039e1e3e8da20540280090ed1e431c76db157c3341bb13a87","./src/vocal.js?v=66":"1441975e909709cbee357f796adbfd4349e6d607e332a017d2ecc496ae3f7e8c","./src/vocal-fx-dsp.js?v=66":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=66":"7bd1a42a86e4d2840b59d8e04597e43287d03d2926ebc626cf8807d1b4334ca6","./src/score.js?v=66":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=66":"cf01ebb0de563727afefab73d196e53e3919f78ccb3298ba6a0e92ff8a8ad36f","./src/staff-score.js?v=66":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=66":"8a9eaed3c841f59f2770acfdfb7a40e50336e6c88b14efb9ce9d9bd47ea21f18","./src/user-styles.js?v=66":"68bd8b845423e2bce89938b3051fd4f5865286bf6b2dcbd5a64a203e9740137c","./src/ots.js?v=66":"17252a038113a543e65251d945d9485fc6eb6c721169176cad2fc3ed3a77825c","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
