// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=62,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=62','./src/app.js?v=62','./src/keyboard-effects.js?v=62','./src/held-arpeggiator.js?v=62','./src/recording-events.js?v=62','./src/music.js?v=62','./src/audio.js?v=62','./src/grand-piano.js?v=62','./src/expressive-instruments.js?v=62','./src/sustained-voices.js?v=62','./src/output-guard.js?v=62','./src/keybed-input.js?v=62','./src/sample-instruments.js?v=62','./src/sample-fingerprint.js?v=62','./src/multisample.js?v=62','./src/performance-expression.js?v=62','./src/dynamics-insert.js?v=62','./src/sequencer.js?v=62','./src/sequencer-ui.js?v=62','./src/wait-practice.js?v=62','./src/voice-editor.js?v=62','./src/physical-voices.js?v=62','./src/scale-tuning.js?v=62','./src/audio-decks.js?v=62','./src/audio-take.js?v=62','./src/wake-lock.js?v=62','./src/project.js?v=62','./src/wav.js?v=62','./src/chord-loop.js?v=62','./src/chord-fingering.js?v=62','./src/pads.js?v=62','./src/drums.js?v=62','./src/style-creator.js?v=62','./src/audio-style.js?v=62','./src/arranger-transition.js?v=62','./src/style-notes.js?v=62','./src/midi-phrase.js?v=62','./src/midi-routing.js?v=62','./src/midi-clock.js?v=62','./src/registration-memory.js?v=62','./src/setlists.js?v=62','./src/vocal.js?v=62','./src/vocal-fx-dsp.js?v=62','./src/vocal-fx-worklet.js?v=62','./src/score.js?v=62','./src/score-ui.js?v=62','./src/staff-score.js?v=62','./src/staff-ui.js?v=62','./src/user-styles.js?v=62','./src/ots.js?v=62','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"efb0624d0d6f35343c7a2a44677f79f1bf346e0d27f37ef723cebaa0fcdbcba6","./index.html":"efb0624d0d6f35343c7a2a44677f79f1bf346e0d27f37ef723cebaa0fcdbcba6","./style.css?v=62":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=62":"a7fc668d19f973cb88f61735aafec073d97571c97a542aec21aa82efead78a73","./src/keyboard-effects.js?v=62":"f0aa302c389a0b737fc6cd89a55e15174986abe3edadce13724c08ed714ba67b","./src/held-arpeggiator.js?v=62":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=62":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=62":"048030f3b81096a357308c0079402bd7755c6f338a85bf1ffff59f5438a41815","./src/audio.js?v=62":"0c030371b489730ab7046ef5173dbe0c50d228c5313f3fc375c2f2ac939c61d2","./src/grand-piano.js?v=62":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=62":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=62":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=62":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=62":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=62":"f11952510bc0d6ce6abb7d00033cc6c041fa47a17b04dc2cff2a9d4397f449ac","./src/sample-fingerprint.js?v=62":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=62":"bfc138d82354f74f78637147997720e32d3c85983e4a0d960c65522949332fc8","./src/performance-expression.js?v=62":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=62":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=62":"5e6f686bd605e2a3531e08e5afcbe1dc05c7cebf64792c65eeeef9892147f44c","./src/sequencer-ui.js?v=62":"6c9dbae1b7a776353cc84f6ab56483212643f3b9fb510422b42923ee6dcdf70b","./src/wait-practice.js?v=62":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=62":"2a0500f4b31cfdd2f5c84e49356f450e236b57a6142f703d574d3ff81e063258","./src/physical-voices.js?v=62":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=62":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=62":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=62":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=62":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=62":"c32301f5fd89c52c2dad870fe6bba79bd3cb227c5fd9e38c72d572fd159aa01e","./src/wav.js?v=62":"c10d39254b985188119788819c2acf8c561a839812d097ea22a9951d86b5c5d7","./src/chord-loop.js?v=62":"2fd319fe72a4f2f8adc0547a35f760643a9c8b0a78415d97222d1457a7f1a440","./src/chord-fingering.js?v=62":"b0dc4dc0ecfd83412544333385c2d6420d06c8eb0aa5c2fd7dba4584312ea383","./src/pads.js?v=62":"eb884ffb103fcbaa1ce888d214bc23809aec05b82d25e404d3ca537bca7536b4","./src/drums.js?v=62":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=62":"500ad55e4029c691941f5333d83bcd7750bf64469971e73c620792d8d081f4b9","./src/audio-style.js?v=62":"e455c3ab07811b9ceabcf0c8cde9b24f90aa42ba2e0642b71e04497434c84038","./src/arranger-transition.js?v=62":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=62":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=62":"aa240a9ae43d509e70bec7f3c7e390446f65d3ae0b9ddeef299ee8b0004307bd","./src/midi-routing.js?v=62":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=62":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=62":"3956408baf43ef847e488e3339340952cbcb60f1bb1866498baa46fc03652878","./src/setlists.js?v=62":"049c77e4f15fb1c693a0404479186fc7029dd00035fc79a902e2cfe337162de2","./src/vocal.js?v=62":"6bb7455d48ecc0ee849aea7a1755ffc0ebbdab5ff9315352a957c1699215f467","./src/vocal-fx-dsp.js?v=62":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=62":"895ad298c784ede39479577103f86b74ece136ccc8a5012e3d4f096437a99db4","./src/score.js?v=62":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=62":"3cb6393257f63bd870bd1c1196ab06d92d386147e1f0a094e20e3fce28d2e390","./src/staff-score.js?v=62":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=62":"14dd5659431b091ff92e8cc8648896696816a737d58825f42b983e55509ba027","./src/user-styles.js?v=62":"88c3e825715168efa3c48f132a7b60e084cf3de98429b1d8162c4ddb7b63f0c9","./src/ots.js?v=62":"e7a56159558b2493cea0bacbc1cca9f9e4672d0a02840eb6c034b71b2629cffc","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
