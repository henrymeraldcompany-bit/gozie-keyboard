// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=64,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=64','./src/app.js?v=64','./src/keyboard-effects.js?v=64','./src/held-arpeggiator.js?v=64','./src/recording-events.js?v=64','./src/music.js?v=64','./src/audio.js?v=64','./src/grand-piano.js?v=64','./src/expressive-instruments.js?v=64','./src/sustained-voices.js?v=64','./src/output-guard.js?v=64','./src/keybed-input.js?v=64','./src/sample-instruments.js?v=64','./src/sample-fingerprint.js?v=64','./src/multisample.js?v=64','./src/performance-expression.js?v=64','./src/dynamics-insert.js?v=64','./src/sequencer.js?v=64','./src/sequencer-ui.js?v=64','./src/wait-practice.js?v=64','./src/voice-editor.js?v=64','./src/physical-voices.js?v=64','./src/scale-tuning.js?v=64','./src/audio-decks.js?v=64','./src/audio-take.js?v=64','./src/wake-lock.js?v=64','./src/project.js?v=64','./src/wav.js?v=64','./src/chord-loop.js?v=64','./src/chord-fingering.js?v=64','./src/pads.js?v=64','./src/drums.js?v=64','./src/style-creator.js?v=64','./src/audio-style.js?v=64','./src/arranger-transition.js?v=64','./src/style-notes.js?v=64','./src/midi-phrase.js?v=64','./src/midi-routing.js?v=64','./src/midi-clock.js?v=64','./src/registration-memory.js?v=64','./src/setlists.js?v=64','./src/vocal.js?v=64','./src/vocal-fx-dsp.js?v=64','./src/vocal-fx-worklet.js?v=64','./src/score.js?v=64','./src/score-ui.js?v=64','./src/staff-score.js?v=64','./src/staff-ui.js?v=64','./src/user-styles.js?v=64','./src/ots.js?v=64','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"1ce3fd6b75061a22f40df2dd639a7e66cbf352a61bb9911aeafa6badbe757269","./index.html":"1ce3fd6b75061a22f40df2dd639a7e66cbf352a61bb9911aeafa6badbe757269","./style.css?v=64":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=64":"4a1f97db259e8d2683d268c1456d22c8c84a6407d6807bccd095751af0045325","./src/keyboard-effects.js?v=64":"65a9c6af28b75f9e0f64bcabc0c00c25e514ff83a648d1d53d2bc9e0f6b87fe2","./src/held-arpeggiator.js?v=64":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=64":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=64":"98ec2ab8404a20b1dfb8224d88f3af8d6f3b98025d71f7f58f625913f8c2a507","./src/audio.js?v=64":"72de409f799b2f2f0ea9c928aac1d40b851192c57f5fc042bd1a74d7aefc47e9","./src/grand-piano.js?v=64":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=64":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=64":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=64":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=64":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=64":"7a5cf458f5f56da85f5ea76c36bbdc752aaae718c70256eeb039a1df494cd1b2","./src/sample-fingerprint.js?v=64":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=64":"ed9ed90a79b1057eabd0fff5528d6cddcc6b02ac738f3f10765d99354f320648","./src/performance-expression.js?v=64":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=64":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=64":"086fc4259a20a4694a08f0cf5820dc0d008bd886d326c542efb614ce8548428a","./src/sequencer-ui.js?v=64":"23989bf6221e7e4d667fbe558f26a291ac13c163c03d4c2e5800596591dc1387","./src/wait-practice.js?v=64":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=64":"17bfc6c13d1a9e6ca7c3011b85e681fee7197119c6b8a2cf67389784e744b5d8","./src/physical-voices.js?v=64":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=64":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=64":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=64":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=64":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=64":"2c2d6e4d4596ae75804668b0f6885cf276e6ec27e174df58ed0412938df8785b","./src/wav.js?v=64":"6e9b3225a5e30209911a5aa052d5589ca2145322535de7556cb1459642c93627","./src/chord-loop.js?v=64":"34b586fc7c6d2d5f9db1e7099ea5233102868c76b08278cd14d6b1c6dd5833b8","./src/chord-fingering.js?v=64":"3f0c78b94933af5af68d2c8bb15a0617fc5628bc5df7891bbc495ec49677ac31","./src/pads.js?v=64":"c24b67a3ea7d1725dcf1c11a4cb0e25681969c01efbf444eb9e652c3c8e6ab14","./src/drums.js?v=64":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=64":"302e56ac6de22c76c560dc358572b8de50722ca2b907fad21c6bde89827980bc","./src/audio-style.js?v=64":"b4d783179dd1b7fbddf15607ae637b683e939cddafd25c7fa7e26705c860bdba","./src/arranger-transition.js?v=64":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=64":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=64":"34307515dc391b3615366f664c62ac71640ea7bc308d00e53bc745404668de85","./src/midi-routing.js?v=64":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=64":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=64":"0eaac3ec75f1bb910f09e608d2155935848894ce1dd6ee79f91fb62439d254e6","./src/setlists.js?v=64":"f5615efc8be94e303a6d02e8b55c7c4285e232b13ee17f37afaa6ef16639e05f","./src/vocal.js?v=64":"870f23b80ce083b636286b2147de9324b7f1693fa5bf6244c47412481c26b457","./src/vocal-fx-dsp.js?v=64":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=64":"db2c1ef84800a1c49ee9f2eee36bc17053ada68819b33a7a6c3b73241e836289","./src/score.js?v=64":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=64":"a0ac09707e9696dd79721a0c950a8469d33b25e45b6e660a2f2bd1e42e910a2c","./src/staff-score.js?v=64":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=64":"66ce450e2356b5d4c005e88635c419ce9ad72b45e64b5e33a798e88910c16b7b","./src/user-styles.js?v=64":"eb6b8ac6b19801304a5c8ea73243684fd73cd985e0367b6cb5b6805573b3e48b","./src/ots.js?v=64":"e87c49a8a5f4a8703d65db56d91005237ed6545fdfbfd60f1258874947243f2b","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
