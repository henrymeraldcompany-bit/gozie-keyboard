// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=47,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=47','./src/app.js?v=47','./src/keyboard-effects.js?v=47','./src/recording-events.js?v=47','./src/music.js?v=47','./src/audio.js?v=47','./src/grand-piano.js?v=47','./src/expressive-instruments.js?v=47','./src/sustained-voices.js?v=47','./src/output-guard.js?v=47','./src/keybed-input.js?v=47','./src/sample-instruments.js?v=47','./src/sample-fingerprint.js?v=47','./src/multisample.js?v=47','./src/performance-expression.js?v=47','./src/dynamics-insert.js?v=47','./src/sequencer.js?v=47','./src/sequencer-ui.js?v=47','./src/wait-practice.js?v=47','./src/voice-editor.js?v=47','./src/physical-voices.js?v=47','./src/scale-tuning.js?v=47','./src/audio-decks.js?v=47','./src/audio-take.js?v=47','./src/wake-lock.js?v=47','./src/project.js?v=47','./src/wav.js?v=47','./src/chord-loop.js?v=47','./src/chord-fingering.js?v=47','./src/pads.js?v=47','./src/drums.js?v=47','./src/style-creator.js?v=47','./src/audio-style.js?v=47','./src/arranger-transition.js?v=47','./src/style-notes.js?v=47','./src/midi-phrase.js?v=47','./src/midi-routing.js?v=47','./src/midi-clock.js?v=47','./src/registration-memory.js?v=47','./src/setlists.js?v=47','./src/vocal.js?v=47','./src/vocal-fx-dsp.js?v=47','./src/vocal-fx-worklet.js?v=47','./src/score.js?v=47','./src/score-ui.js?v=47','./src/user-styles.js?v=47','./src/ots.js?v=47','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"59d5705994fc8ed8e920a2a41455a68066af79b3aba49d1ab1e25f56b50afca4","./index.html":"59d5705994fc8ed8e920a2a41455a68066af79b3aba49d1ab1e25f56b50afca4","./style.css?v=47":"cf54e4edf70160ec42f0a1413ae423e797235961f37babebab68323fe71368f3","./src/app.js?v=47":"9e2a9fc44bd146d894df9c775752fd0393620e22c9d75b0108a81ec4f6bd53c4","./src/keyboard-effects.js?v=47":"266b470cc1737711f46f15902ffce19bd7d57d431fc07180bb927f30f9923657","./src/recording-events.js?v=47":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=47":"2a5ea0c27dd109aed24e24c69dba1574eed35b973a388bb411e01447b649cded","./src/audio.js?v=47":"7eb482b53cc3a5d9645623890379347203094b6ba19dfe525b41631bfaa99bc7","./src/grand-piano.js?v=47":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=47":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=47":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=47":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=47":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=47":"6c6217fd4ba5d8088b1b52cc996fd1858bc8dad17d523d1542aec54e61646ef5","./src/sample-fingerprint.js?v=47":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=47":"65ef8659e18f66e04b0aacae3f9c7a058a4c8cd26a7e4529f9daa461e3fdb74b","./src/performance-expression.js?v=47":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=47":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=47":"3b0b7cbbc1f9a69bedc4bcc5e8649eba67a37770ea2b47fd6715563f484129ad","./src/sequencer-ui.js?v=47":"e7a05b38ad4dee4905167b1e9b6ff185b3f4e1c2c975fbd6eff8648db79b0e4d","./src/wait-practice.js?v=47":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=47":"52b4d7c3b54fb28b0a3237e827f9e9b2621a27c6645da666ab3ee21a61d968f0","./src/physical-voices.js?v=47":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=47":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=47":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=47":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=47":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=47":"aa515af7517a87b653228c7e48441593f6a7994834adadf474106c96e745536f","./src/wav.js?v=47":"458d2adde166f79b6a6591bb2c5249b50f8331a8f65c1ba6f47b09524fbde289","./src/chord-loop.js?v=47":"45e63f2750a185922b43d9d27aabf5eb9a0e65325c709d64973d5daa0d1f0206","./src/chord-fingering.js?v=47":"5defdae0a41cce6f9e2c2a10a67490cdae1521439e8f5e6edd4505ac57b2912e","./src/pads.js?v=47":"6a82a84da12a5e1248e1d1c03665c586a7f51476c1e2a956fcb28b62e1ff7d6b","./src/drums.js?v=47":"3b510c39328f1508db59c4ba51bfb31ca5b40a9f1ba17f8bf5b5f3d90bcca7c8","./src/style-creator.js?v=47":"b9167d8a490177f0c0abad38e126d01060bbe4bb8f82d15cecad4072dc875500","./src/audio-style.js?v=47":"68a8a2a535ccd76b25596bcafa19cdf15103c6ccf7c1dcd343ef95fd880dc543","./src/arranger-transition.js?v=47":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=47":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=47":"0d3ae3d3c5a4d2a1dfed6779fdefac15224135648838edad03d27f37a9d80e61","./src/midi-routing.js?v=47":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=47":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=47":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=47":"9d35c42a2429b31d8f5d53b55de1c87370f2efbf72d36b0ca6cae6cda36587b3","./src/vocal.js?v=47":"66b2f0e870e5b41831de2a1b074ce2f303dbb3b0c69842de897ed899f596523a","./src/vocal-fx-dsp.js?v=47":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=47":"ac93ed268f46da5439227fd50a71275a99a4002deb6e53d549fe0abea73384d8","./src/score.js?v=47":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=47":"677019fe254c5df96ce8b31e5162d31f524f3b2076555cd418fa1cc7c50be986","./src/user-styles.js?v=47":"d19e744c35255928dc6391b9bade641a9c36639170bd4de51478a5b4e4ccb2d2","./src/ots.js?v=47":"14ad9c988f9257bc30597459ed76f46bf83f0275be97d6d586c29dd32084b7f4","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
