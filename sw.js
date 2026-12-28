// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=57,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=57','./src/app.js?v=57','./src/keyboard-effects.js?v=57','./src/held-arpeggiator.js?v=57','./src/recording-events.js?v=57','./src/music.js?v=57','./src/audio.js?v=57','./src/grand-piano.js?v=57','./src/expressive-instruments.js?v=57','./src/sustained-voices.js?v=57','./src/output-guard.js?v=57','./src/keybed-input.js?v=57','./src/sample-instruments.js?v=57','./src/sample-fingerprint.js?v=57','./src/multisample.js?v=57','./src/performance-expression.js?v=57','./src/dynamics-insert.js?v=57','./src/sequencer.js?v=57','./src/sequencer-ui.js?v=57','./src/wait-practice.js?v=57','./src/voice-editor.js?v=57','./src/physical-voices.js?v=57','./src/scale-tuning.js?v=57','./src/audio-decks.js?v=57','./src/audio-take.js?v=57','./src/wake-lock.js?v=57','./src/project.js?v=57','./src/wav.js?v=57','./src/chord-loop.js?v=57','./src/chord-fingering.js?v=57','./src/pads.js?v=57','./src/drums.js?v=57','./src/style-creator.js?v=57','./src/audio-style.js?v=57','./src/arranger-transition.js?v=57','./src/style-notes.js?v=57','./src/midi-phrase.js?v=57','./src/midi-routing.js?v=57','./src/midi-clock.js?v=57','./src/registration-memory.js?v=57','./src/setlists.js?v=57','./src/vocal.js?v=57','./src/vocal-fx-dsp.js?v=57','./src/vocal-fx-worklet.js?v=57','./src/score.js?v=57','./src/score-ui.js?v=57','./src/staff-score.js?v=57','./src/staff-ui.js?v=57','./src/user-styles.js?v=57','./src/ots.js?v=57','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"cbdb2b6997a766659a79b59686153ba85ce3242d59445664f04b7fc77cba0581","./index.html":"cbdb2b6997a766659a79b59686153ba85ce3242d59445664f04b7fc77cba0581","./style.css?v=57":"42fef57defd0cb0f8d0fede60c71749846f78f2e643de227a72a9d21ba82907b","./src/app.js?v=57":"28cb66e3d81e3c4d2e0700d27eccf4c63e265a0f5cc232f0b62e22f9ca5acbfe","./src/keyboard-effects.js?v=57":"b77d067fad31c37186160d6e10d695ec8ddaf4d76d951f817b538b960ba2fbe7","./src/held-arpeggiator.js?v=57":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=57":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=57":"f2fafb01c45474483ee301e3ac095415cd0e12e9686e0d8afc9abe94322d4622","./src/audio.js?v=57":"e5661236e1f509627dcb67b8b1082f310d8e0ffd5f15f6e6b1da168bd8b138bb","./src/grand-piano.js?v=57":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=57":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=57":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=57":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=57":"725dc24957e0ab66801fc629c6390340ed309b8bc91c391553979f940725ddcb","./src/sample-instruments.js?v=57":"c961be8429465c6265d2b8e243d71f4e859472091f9bee9424e0300fb16ff884","./src/sample-fingerprint.js?v=57":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=57":"6ea53c9ab8cd711846b50b66f89b8008d8b661762e40bede3dee7396d4c1896c","./src/performance-expression.js?v=57":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=57":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=57":"9fe7c9ee6022dc3efced06482148615248cf59df0adb3366c4b5c20dbecc0ebb","./src/sequencer-ui.js?v=57":"705e548aec76d147559cc307f661a0dbc6a9967d1e7a65963d07c2f956481221","./src/wait-practice.js?v=57":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=57":"95003862468178985d5ff5f2af128f0b46ee4763ceb470cc0cf58b042aa85983","./src/physical-voices.js?v=57":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=57":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=57":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=57":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=57":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=57":"3bcfed4f3d49b749edc9302b0a1a733a45b4e2b727bcfd0049b763d1f3d4c555","./src/wav.js?v=57":"c71913eee8c11806a2c889c87e8aa32bd1d4bc7840adec3a5c500d6684c83e75","./src/chord-loop.js?v=57":"14b518c4bbd48fde9258d371667ca4b6f482610a03444fb3ac4dd39b7cd97da9","./src/chord-fingering.js?v=57":"6a6e82bc81c5f2a4b94045961927dfc2510a0ca932b64e1720b48aa37e948336","./src/pads.js?v=57":"8349a5faf598025070f63b6547c01340c263ec638e699e6e425540ea177b40bc","./src/drums.js?v=57":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=57":"e299138b9ece22d3c5a312079ff6c571de3ad507b82e33780d5584106a254e1e","./src/audio-style.js?v=57":"b60287b30c7c8257321c3ed7a4b33489ff4542cbeb985b0c595aaff20bd910ff","./src/arranger-transition.js?v=57":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=57":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=57":"6f1d82e27d6b6d4a47fa49b700aadc5f17799408f1dcc9546e4b1c7c30fda478","./src/midi-routing.js?v=57":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=57":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=57":"80e2222cd67d878819f736cb57e15662a8c8a5dbb168617e30b60386220997db","./src/setlists.js?v=57":"942264c1ab4b0c57829f8b14f88537d5951875a69a3740b76281eb11bf8c4369","./src/vocal.js?v=57":"7915f05f758f8e749e3ae070ab1d4c51b92d8ca1e9ff2d02a9dc8a00c080b2a2","./src/vocal-fx-dsp.js?v=57":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=57":"726b99c7c3df57968e64f343cc8434d3ce7c115758f0a25932519f242906a18f","./src/score.js?v=57":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=57":"7f49c4f4e53ee4a70128c12938a3e8cc0b3a7a96230df56de4661dcaec43c7cd","./src/staff-score.js?v=57":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=57":"bd5d0712b83524372da2f20209a6c0aaf609dde17806df124748c1ba32d2fb5a","./src/user-styles.js?v=57":"5ccba6f998db2228504cd5ea085d3e8d756e103103d780da0d96ee6e54662f43","./src/ots.js?v=57":"f6fc5634cb264c6c9e2cc88f6adc9bc649275119cb9d10b881cf362fbe83f8b8","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
