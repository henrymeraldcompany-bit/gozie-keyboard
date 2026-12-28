// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=48,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=48','./src/app.js?v=48','./src/keyboard-effects.js?v=48','./src/held-arpeggiator.js?v=48','./src/recording-events.js?v=48','./src/music.js?v=48','./src/audio.js?v=48','./src/grand-piano.js?v=48','./src/expressive-instruments.js?v=48','./src/sustained-voices.js?v=48','./src/output-guard.js?v=48','./src/keybed-input.js?v=48','./src/sample-instruments.js?v=48','./src/sample-fingerprint.js?v=48','./src/multisample.js?v=48','./src/performance-expression.js?v=48','./src/dynamics-insert.js?v=48','./src/sequencer.js?v=48','./src/sequencer-ui.js?v=48','./src/wait-practice.js?v=48','./src/voice-editor.js?v=48','./src/physical-voices.js?v=48','./src/scale-tuning.js?v=48','./src/audio-decks.js?v=48','./src/audio-take.js?v=48','./src/wake-lock.js?v=48','./src/project.js?v=48','./src/wav.js?v=48','./src/chord-loop.js?v=48','./src/chord-fingering.js?v=48','./src/pads.js?v=48','./src/drums.js?v=48','./src/style-creator.js?v=48','./src/audio-style.js?v=48','./src/arranger-transition.js?v=48','./src/style-notes.js?v=48','./src/midi-phrase.js?v=48','./src/midi-routing.js?v=48','./src/midi-clock.js?v=48','./src/registration-memory.js?v=48','./src/setlists.js?v=48','./src/vocal.js?v=48','./src/vocal-fx-dsp.js?v=48','./src/vocal-fx-worklet.js?v=48','./src/score.js?v=48','./src/score-ui.js?v=48','./src/user-styles.js?v=48','./src/ots.js?v=48','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"3fde9c4ca74974a66ba0bce3405068e05ce56d0159127a1f4dc139287465515b","./index.html":"3fde9c4ca74974a66ba0bce3405068e05ce56d0159127a1f4dc139287465515b","./style.css?v=48":"cf54e4edf70160ec42f0a1413ae423e797235961f37babebab68323fe71368f3","./src/app.js?v=48":"37f9695291350d0cd1d888a5951dba15a41472f40ac714ab065d9d22acaa8417","./src/keyboard-effects.js?v=48":"8ade86a9c1fd4cae04d7876918d2f117a68f530024624e1f6890c4bcc30d2111","./src/held-arpeggiator.js?v=48":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=48":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=48":"a4367649d262da036a8d869bee3e40973eb3f6ea94f1a97a2ad7e37d7fffa655","./src/audio.js?v=48":"cbe8648283e55e30875890e1f6d14815d2cf8e522b216c0627655b11154baa79","./src/grand-piano.js?v=48":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=48":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=48":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=48":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=48":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=48":"73b4290444882eb9d0e136fe4a91f3bf6e3d07af131a1c84588a2efaabd0bae0","./src/sample-fingerprint.js?v=48":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=48":"8c3640400eda7bf649659a103e5cd06c116b26423bf36c2d362f9bdb8c30fb6c","./src/performance-expression.js?v=48":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=48":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=48":"d24bde777aeede37b462d306344575f23d034e990a7eca4a700b21ebb3534cc3","./src/sequencer-ui.js?v=48":"7dba3d317efaff53504d7b8855fde55726a148168e3fd1c84c211a85c3926897","./src/wait-practice.js?v=48":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=48":"d03cd0d105b87e93c02d3f8e75489471834c30173c281b919c0f2d6eee02e903","./src/physical-voices.js?v=48":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=48":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=48":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=48":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=48":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=48":"0786dcdaaeeab3e69654c2ef4fcf6db17243a7a1345ab04e101b1f72435ff3e6","./src/wav.js?v=48":"b2a477920c62d766fcab72f190b5bd63e975bd95f4b5c608a361ad39b8bf192a","./src/chord-loop.js?v=48":"c7ffa7e752de02ce2f87023829b89eb53f867b45247b3a7a15572ff46a933c09","./src/chord-fingering.js?v=48":"7d10cb2acabc3879ee20e7031c4b9bc5cc712a9020c7976b677efd9623c84fc1","./src/pads.js?v=48":"174da11c6179e98cd2298b1750fd6a855ea9abbb733e31cdc890a2c08ac0c5fe","./src/drums.js?v=48":"3b510c39328f1508db59c4ba51bfb31ca5b40a9f1ba17f8bf5b5f3d90bcca7c8","./src/style-creator.js?v=48":"dde38d8ac32811e5dc5c9dfb0eef948e239cb3fc588ad54fdbc0d715deeac031","./src/audio-style.js?v=48":"72cbcbff514db168391c6205c7e468aa647a8c75b348163535ca27ce9f0fec13","./src/arranger-transition.js?v=48":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=48":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=48":"98e48b32e901271796c34627049776fba0292952b9e139adfb483533b084edca","./src/midi-routing.js?v=48":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=48":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=48":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=48":"410f2eb3820941224b195875801f2e543154219d5afb4e8ee90d3b322b7348a6","./src/vocal.js?v=48":"cfbff5332103201c72e7e434022d7144d82534f76d9281f490e0810c2a30e711","./src/vocal-fx-dsp.js?v=48":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=48":"bb80228726a941696441d2195ba6ffa1a31359335b6a0e0532a065194817e304","./src/score.js?v=48":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=48":"4d090e94106b902e568e7e54db163cc688cbddb835e134663de86976669dc7b2","./src/user-styles.js?v=48":"fa7b855b56d8f1d39526a4f8cb55dc59824d40bc49c21f4fa2aecaf7cc7999f9","./src/ots.js?v=48":"f0b04580750664d65601b2542d853c823787ccbe7d093fc84958bcb0d8c24680","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
