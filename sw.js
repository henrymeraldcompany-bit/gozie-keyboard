// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=67,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=67','./src/app.js?v=67','./src/keyboard-effects.js?v=67','./src/held-arpeggiator.js?v=67','./src/recording-events.js?v=67','./src/music.js?v=67','./src/audio.js?v=67','./src/grand-piano.js?v=67','./src/expressive-instruments.js?v=67','./src/sustained-voices.js?v=67','./src/output-guard.js?v=67','./src/keybed-input.js?v=67','./src/sample-instruments.js?v=67','./src/sample-fingerprint.js?v=67','./src/multisample.js?v=67','./src/performance-expression.js?v=67','./src/dynamics-insert.js?v=67','./src/sequencer.js?v=67','./src/sequencer-ui.js?v=67','./src/wait-practice.js?v=67','./src/voice-editor.js?v=67','./src/physical-voices.js?v=67','./src/scale-tuning.js?v=67','./src/audio-decks.js?v=67','./src/audio-take.js?v=67','./src/wake-lock.js?v=67','./src/project.js?v=67','./src/wav.js?v=67','./src/chord-loop.js?v=67','./src/chord-fingering.js?v=67','./src/pads.js?v=67','./src/drums.js?v=67','./src/style-creator.js?v=67','./src/audio-style.js?v=67','./src/arranger-transition.js?v=67','./src/style-notes.js?v=67','./src/midi-phrase.js?v=67','./src/midi-routing.js?v=67','./src/midi-clock.js?v=67','./src/registration-memory.js?v=67','./src/setlists.js?v=67','./src/vocal.js?v=67','./src/vocal-fx-dsp.js?v=67','./src/vocal-fx-worklet.js?v=67','./src/score.js?v=67','./src/score-ui.js?v=67','./src/staff-score.js?v=67','./src/staff-ui.js?v=67','./src/user-styles.js?v=67','./src/ots.js?v=67','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"7dfc16750f1cb08710c8cc25e75aea527a3f1692c9ba2ec0249662aab20b223a","./index.html":"7dfc16750f1cb08710c8cc25e75aea527a3f1692c9ba2ec0249662aab20b223a","./style.css?v=67":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=67":"8902190f9c6321901e57e40bb0d568da7772e53105b4f072d4394287d64deef6","./src/keyboard-effects.js?v=67":"239e8162e3273b87920618516a8632b2f9327b674f09e82ae989b7e3c5294da2","./src/held-arpeggiator.js?v=67":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=67":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=67":"8accf7b941d0c881fa6e33cb3da1566599f69fef97fbc166faae32bdba3c920a","./src/audio.js?v=67":"0a9c78618543032611d524121c1eb295fd0f7d277d154daff8752f6bb14afc4d","./src/grand-piano.js?v=67":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=67":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=67":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=67":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=67":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=67":"63ec29f355192c58b27bd2f8e8f8850d70c2014459850acc37d6ebda391a69ef","./src/sample-fingerprint.js?v=67":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=67":"4f74c053ae4e395bb92f0e128f74761ce391b87168e04e6c88fb5c9e03b88ae8","./src/performance-expression.js?v=67":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=67":"8a142c5da9cf0a1a5c0f30e46f85de6ab5ff09806532a6a2d7a22d403b028384","./src/sequencer.js?v=67":"d2b180a2c5e3dc604cc82bb4e3404e534a5c2a58054c9cd762921c1a4c3d740a","./src/sequencer-ui.js?v=67":"8e8f4801357b23255a3d7fd8ff09c1065bae58e386d23192ea9a5ec8a221e10c","./src/wait-practice.js?v=67":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=67":"bffe67252b3226dfb8f8b286e5dd875a8ce042fd70f20d15ba7cfeb685c616f6","./src/physical-voices.js?v=67":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=67":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=67":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=67":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=67":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=67":"6ed830f92b1f683732ba9c959d2a13f5794f96cf1c0cb8a8416d798deb6362f3","./src/wav.js?v=67":"bc38dfcbb9136e3fda40de75a8893c7fbd8b3490cbac1439a8538b15f0f38613","./src/chord-loop.js?v=67":"7870713957a095ac55176ad72367a2867154a3d7bb748923058289a45c4ebc71","./src/chord-fingering.js?v=67":"93187d0dd472679512d0c0ffcd48cc5f9006c46a1f11765cc240224fb76e3fbd","./src/pads.js?v=67":"a230b1890c2bf34e90131f37bde5f93d343c86f7dddb539b27f244043665b5d2","./src/drums.js?v=67":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=67":"4aa07a9ee449bf33bd42339a36a334521ea076c6c9c62dc3689dd8c7e0311b3a","./src/audio-style.js?v=67":"393229ad1189a2fb6e777f42ec139d71903de567e07861246fadf271ceb4b32a","./src/arranger-transition.js?v=67":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=67":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=67":"2580accfa2630dda2c84fbfb5f444d1d7a46410ed6402e2fa9ec8c603e01e4fd","./src/midi-routing.js?v=67":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=67":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=67":"48e0098732b56dc7048567225939696a17725793f8fa1db222013b3d94bd73e4","./src/setlists.js?v=67":"93980fb815c264c0c48b62a96868312e1204e5ec26da485fbd269512c25acd41","./src/vocal.js?v=67":"b855bdbb999374ae4dbee60a7f73eb26fd8cbca43dd90aa6bc391e2834888ecf","./src/vocal-fx-dsp.js?v=67":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=67":"81f960a2a3d53a3947e88dc0efa9710f912a8d7a26e33619a79ebe4d4c0d7fc5","./src/score.js?v=67":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=67":"da8319dc1774d6c1c119cd19887444e124a7fff59f6ad03c5b3d79e34f96e588","./src/staff-score.js?v=67":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=67":"dbb589cc76a27124aab5ac40883889be5aea9edc76973892e7f867b0612f54ec","./src/user-styles.js?v=67":"c5c7d2152e72b865c5cb7877b003217c01b48d719b5ec4128ca5f3441a3a9db5","./src/ots.js?v=67":"7a73282da5cf6c87364c9d603e195cbd164ecf9fc662821de185026a9869273f","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
