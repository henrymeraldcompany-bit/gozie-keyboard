// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=65,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=65','./src/app.js?v=65','./src/keyboard-effects.js?v=65','./src/held-arpeggiator.js?v=65','./src/recording-events.js?v=65','./src/music.js?v=65','./src/audio.js?v=65','./src/grand-piano.js?v=65','./src/expressive-instruments.js?v=65','./src/sustained-voices.js?v=65','./src/output-guard.js?v=65','./src/keybed-input.js?v=65','./src/sample-instruments.js?v=65','./src/sample-fingerprint.js?v=65','./src/multisample.js?v=65','./src/performance-expression.js?v=65','./src/dynamics-insert.js?v=65','./src/sequencer.js?v=65','./src/sequencer-ui.js?v=65','./src/wait-practice.js?v=65','./src/voice-editor.js?v=65','./src/physical-voices.js?v=65','./src/scale-tuning.js?v=65','./src/audio-decks.js?v=65','./src/audio-take.js?v=65','./src/wake-lock.js?v=65','./src/project.js?v=65','./src/wav.js?v=65','./src/chord-loop.js?v=65','./src/chord-fingering.js?v=65','./src/pads.js?v=65','./src/drums.js?v=65','./src/style-creator.js?v=65','./src/audio-style.js?v=65','./src/arranger-transition.js?v=65','./src/style-notes.js?v=65','./src/midi-phrase.js?v=65','./src/midi-routing.js?v=65','./src/midi-clock.js?v=65','./src/registration-memory.js?v=65','./src/setlists.js?v=65','./src/vocal.js?v=65','./src/vocal-fx-dsp.js?v=65','./src/vocal-fx-worklet.js?v=65','./src/score.js?v=65','./src/score-ui.js?v=65','./src/staff-score.js?v=65','./src/staff-ui.js?v=65','./src/user-styles.js?v=65','./src/ots.js?v=65','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"dfd31f2675369ff49f1cc4e8d22e91fab6cb9b5f2d72c9661a9df225f9592577","./index.html":"dfd31f2675369ff49f1cc4e8d22e91fab6cb9b5f2d72c9661a9df225f9592577","./style.css?v=65":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=65":"17e78edd43bdc9a27011a61de3ab564f885e03ac56aa71d8f37e4d6241cc4150","./src/keyboard-effects.js?v=65":"998d409c8b7179c21be7e73584bc1e29ee84c597d4798b34a6cf907fe3d6f7ea","./src/held-arpeggiator.js?v=65":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=65":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=65":"57c398cbb7a36845537faa75047167a2ec12f92a136484520fcc3fca6dd72b0e","./src/audio.js?v=65":"9a09b3835d523defa08c2a26efd2cf2cb29bb52cdefc91e16631ce3643931588","./src/grand-piano.js?v=65":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=65":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=65":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=65":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=65":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=65":"a2e1cda045dc4b6a6ac04853d71900a3046d293ca8d8a19a2209b596531510d5","./src/sample-fingerprint.js?v=65":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=65":"f3678877bc7cc4e06f62a3e548b003892b4e982fed2f7b02a79cf46558e47e8c","./src/performance-expression.js?v=65":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=65":"8a142c5da9cf0a1a5c0f30e46f85de6ab5ff09806532a6a2d7a22d403b028384","./src/sequencer.js?v=65":"01185ee1c7986ded21a85a304b04aa9c2edb540ef1a859f37a2b1b27543cc849","./src/sequencer-ui.js?v=65":"44bd5998ccc3f38e3caa03c00c873c93c2003c3322cb102578ede6318313b8eb","./src/wait-practice.js?v=65":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=65":"a56869b345f8edeec14cb03948c42bcae89c6eca8248c949bd90f010896cad19","./src/physical-voices.js?v=65":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=65":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=65":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=65":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=65":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=65":"68c33e3a944e047e958ec057dfdbc09051fcd71acc67a893003693c660d67901","./src/wav.js?v=65":"2f3c7ee0de526d1cb0e1746592b6045c698cdd2863b3781b6c8b1184d1d5a4fb","./src/chord-loop.js?v=65":"67008804bcfe1674099a83f34f927c5939457bd66a31cd8d24c801711f3c2cf2","./src/chord-fingering.js?v=65":"bce18e044b821443418b8a28e0219ffbd90d82e93b5a206d60e6b7bdc6adcd9a","./src/pads.js?v=65":"8f12747d60a915db60b1e558168c559ada10c7c881fea3fc35f82a655fe22f6b","./src/drums.js?v=65":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=65":"67e1c70110504e23974953b9f3cddbfba88dcdf8096b2ce8da9844ccbfcb4b9e","./src/audio-style.js?v=65":"632669518f70424a79d5f5de499e0066de506bb38b7eb84e656eb9b9e6e14819","./src/arranger-transition.js?v=65":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=65":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=65":"4a02345f3576389e52cc7de0fd57d8d354a5d7b57e7aaeb0e5aa3525eef9bb1d","./src/midi-routing.js?v=65":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=65":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=65":"f70ae4286f82c743d13cac2dd2578780ca656de27e21d55e6c571f47fbbb3fb6","./src/setlists.js?v=65":"c1e8fae5708a928b315d39cc8c62fa509f1db811a44be2e09588fc224ff26cc3","./src/vocal.js?v=65":"52a7364ad4dfaf8a7f9ef8349887368b9e09bfc7904c486921678575068e5409","./src/vocal-fx-dsp.js?v=65":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=65":"8a03bce4ad7ce572ca69920be2f4b9ef8f3cc1d2d5e2298ad195428604aef0bb","./src/score.js?v=65":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=65":"b982f62ba8d77117c7ebba4894bb80f94c4f14776f630b4aad897eddc1d03fed","./src/staff-score.js?v=65":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=65":"b373fffec1c9a4a7749597b3b6f39b3d4439c4a8e4ee8d6c745fdcbecc7ba7ed","./src/user-styles.js?v=65":"502f6b3cf16b946996bb559b6775b5f8d6987d50b8b072693d93d26be90835a0","./src/ots.js?v=65":"1e99ff3cb1023d264f93293dbf87a4023d48e0e251eab870f06e666e05634413","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
