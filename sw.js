// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=49,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=49','./src/app.js?v=49','./src/keyboard-effects.js?v=49','./src/held-arpeggiator.js?v=49','./src/recording-events.js?v=49','./src/music.js?v=49','./src/audio.js?v=49','./src/grand-piano.js?v=49','./src/expressive-instruments.js?v=49','./src/sustained-voices.js?v=49','./src/output-guard.js?v=49','./src/keybed-input.js?v=49','./src/sample-instruments.js?v=49','./src/sample-fingerprint.js?v=49','./src/multisample.js?v=49','./src/performance-expression.js?v=49','./src/dynamics-insert.js?v=49','./src/sequencer.js?v=49','./src/sequencer-ui.js?v=49','./src/wait-practice.js?v=49','./src/voice-editor.js?v=49','./src/physical-voices.js?v=49','./src/scale-tuning.js?v=49','./src/audio-decks.js?v=49','./src/audio-take.js?v=49','./src/wake-lock.js?v=49','./src/project.js?v=49','./src/wav.js?v=49','./src/chord-loop.js?v=49','./src/chord-fingering.js?v=49','./src/pads.js?v=49','./src/drums.js?v=49','./src/style-creator.js?v=49','./src/audio-style.js?v=49','./src/arranger-transition.js?v=49','./src/style-notes.js?v=49','./src/midi-phrase.js?v=49','./src/midi-routing.js?v=49','./src/midi-clock.js?v=49','./src/registration-memory.js?v=49','./src/setlists.js?v=49','./src/vocal.js?v=49','./src/vocal-fx-dsp.js?v=49','./src/vocal-fx-worklet.js?v=49','./src/score.js?v=49','./src/score-ui.js?v=49','./src/staff-score.js?v=49','./src/staff-ui.js?v=49','./src/user-styles.js?v=49','./src/ots.js?v=49','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"11ed5e2e1e189bf543a8675a2c7227c3d972ccdc773dfede7c715efcb4adde3c","./index.html":"11ed5e2e1e189bf543a8675a2c7227c3d972ccdc773dfede7c715efcb4adde3c","./style.css?v=49":"33c594f76eef04b5d126d4c2367119ce043ddbd7843afe5e3c9fff618847f7ea","./src/app.js?v=49":"afde0db6f82722041b03e30da4987c8b89c78cbc490af6cb88aba04733cb2006","./src/keyboard-effects.js?v=49":"7ad20d91336a7b3d4dfd7b3dc9b2ed5440ae07587e334a113da6509211920bf5","./src/held-arpeggiator.js?v=49":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=49":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=49":"fe9c138a49d0e42e0fa8a528e1dbe7ed506723d574e35c32556d26a36049d48e","./src/audio.js?v=49":"9392b867636c5ca8d2eb809fa9005c1516a265eb276bb23bd2f7ee5665363d3d","./src/grand-piano.js?v=49":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=49":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=49":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=49":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=49":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=49":"df028cfc9ae8cb60223ec2b4f7b0b9d232e42756ba7cf3b5bbc263e5c1da32e5","./src/sample-fingerprint.js?v=49":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=49":"b27b3153b77c212700ac4171e1f673362312a4c5cc5e3e12831e87a76177ca3a","./src/performance-expression.js?v=49":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=49":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=49":"524a598cf111ea34b9f3bd961b459ff3a980f49c8f3fcf07906af9e42013abc0","./src/sequencer-ui.js?v=49":"932daaa7f192a68d7eb97c8496bd341d265c1f715be9434635f463fe5e4a7dbd","./src/wait-practice.js?v=49":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=49":"aeac7f080e4f12cbd6bace9d5a36e6f8789daf61b684a947013d900767a37ae8","./src/physical-voices.js?v=49":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=49":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=49":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=49":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=49":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=49":"7dc45d0b3a91aba2b65ff3bcd94a3400a584794e63cca41e5be090e668886043","./src/wav.js?v=49":"27ee33fe6661ed2d8b4486f9cf80383ac57f9691212e270dfeafac2ba5141e38","./src/chord-loop.js?v=49":"e474fb7015501d1af9ee5c9f1183cf25e8a92019faab2caa67d6738d12477ab6","./src/chord-fingering.js?v=49":"40dbab0d58bc61732ca81c71bfb9b612080fec45282d064c9cdae92fc37b0564","./src/pads.js?v=49":"eae872a85192965220f5de1b8920b8a2c97e95262e88d0ac3d3d23f7d9820f1a","./src/drums.js?v=49":"3b510c39328f1508db59c4ba51bfb31ca5b40a9f1ba17f8bf5b5f3d90bcca7c8","./src/style-creator.js?v=49":"7547235bb29f5df85bf05bebc434c66ce1cd34d319b58154243405e59107013e","./src/audio-style.js?v=49":"cdf94ea101a155fdd9e91f7c96e85a26e680850ff75efffa2470907dd1896eb3","./src/arranger-transition.js?v=49":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=49":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=49":"cdee557c1f7c27e59397321c4732dc9b4a84ed25feec187aff9f3e42b2672f4c","./src/midi-routing.js?v=49":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=49":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=49":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=49":"58d7cf0a1c43b9c363e7a34b0e8a9781292fe87550bfc6a00208f17005cca7e0","./src/vocal.js?v=49":"4393280bceb8056f7eb1c1ef1c087a2b80354452fb77fb65db7e593cd2ed0b53","./src/vocal-fx-dsp.js?v=49":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=49":"f1cb7a1f3f1ea2aed4b1b4efaa6c0c4e98de425904a31c7bfeab77dd97f1f310","./src/score.js?v=49":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=49":"13233c3261cef9794b807b4b80667694fdd3e1799ddc2b267c6064e61773d038","./src/staff-score.js?v=49":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=49":"f71f8247a930b3b05f4be537a0cb12fd61ca9e4da893fce808f1eedae8155ff4","./src/user-styles.js?v=49":"e4c45be55080582b50ccd855551d8459c818c039c0e6b7f555dba43acc800c54","./src/ots.js?v=49":"ce053e9165f86e76b2b28f19d5befa71578a95b3b01636f38ccdd5ced720ccc6","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
