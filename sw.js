// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=52,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=52','./src/app.js?v=52','./src/keyboard-effects.js?v=52','./src/held-arpeggiator.js?v=52','./src/recording-events.js?v=52','./src/music.js?v=52','./src/audio.js?v=52','./src/grand-piano.js?v=52','./src/expressive-instruments.js?v=52','./src/sustained-voices.js?v=52','./src/output-guard.js?v=52','./src/keybed-input.js?v=52','./src/sample-instruments.js?v=52','./src/sample-fingerprint.js?v=52','./src/multisample.js?v=52','./src/performance-expression.js?v=52','./src/dynamics-insert.js?v=52','./src/sequencer.js?v=52','./src/sequencer-ui.js?v=52','./src/wait-practice.js?v=52','./src/voice-editor.js?v=52','./src/physical-voices.js?v=52','./src/scale-tuning.js?v=52','./src/audio-decks.js?v=52','./src/audio-take.js?v=52','./src/wake-lock.js?v=52','./src/project.js?v=52','./src/wav.js?v=52','./src/chord-loop.js?v=52','./src/chord-fingering.js?v=52','./src/pads.js?v=52','./src/drums.js?v=52','./src/style-creator.js?v=52','./src/audio-style.js?v=52','./src/arranger-transition.js?v=52','./src/style-notes.js?v=52','./src/midi-phrase.js?v=52','./src/midi-routing.js?v=52','./src/midi-clock.js?v=52','./src/registration-memory.js?v=52','./src/setlists.js?v=52','./src/vocal.js?v=52','./src/vocal-fx-dsp.js?v=52','./src/vocal-fx-worklet.js?v=52','./src/score.js?v=52','./src/score-ui.js?v=52','./src/staff-score.js?v=52','./src/staff-ui.js?v=52','./src/user-styles.js?v=52','./src/ots.js?v=52','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"29b7c31b1b9b6b4d276064e1ab382fc14d0b5cb239c4dbb3a97fde9e83576d1f","./index.html":"29b7c31b1b9b6b4d276064e1ab382fc14d0b5cb239c4dbb3a97fde9e83576d1f","./style.css?v=52":"c3d351854efe53e01116c5b0c72ec5c3875ebb6399169bad0d9aebbf29ceea9f","./src/app.js?v=52":"b6d94ef165b96c65381184ca87362c9be03ef53db9f0bbdc19dfb457b4237374","./src/keyboard-effects.js?v=52":"8be176885539ce1b133c67a0bd8c653babdfc78b4e4e4d3be4c12e9bde74d9c5","./src/held-arpeggiator.js?v=52":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=52":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=52":"b2b2da0fb9e4a294ddacd5df7dd0bf1e3f29314edcf28d384da05544c0b8fbfe","./src/audio.js?v=52":"49a1caa685969a9d657961839873d013d6ade62baa5af971f926c7a6ae0bd319","./src/grand-piano.js?v=52":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=52":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=52":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=52":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=52":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=52":"8694d12ae232c2ef77f5fae600de551af7199c0160e5f1933e0f0d9a2dd0ccb2","./src/sample-fingerprint.js?v=52":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=52":"0d1dca0b9a66973332d2a1e6abe259d46b170e69488b95f951aabadf5fafcb8d","./src/performance-expression.js?v=52":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=52":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=52":"6586dfbcc773ff049d3cf7000ca7b62cd44bb487f69a2be2804c13a8c60419f5","./src/sequencer-ui.js?v=52":"f2836ad50f6630bd9c93bb7311289de45239b94b15b589d81c9b976e59e55594","./src/wait-practice.js?v=52":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=52":"330ad7bc84808004a59d9b1e49dbaa9251a0604c0b6dce93415d7485e7a6f8a9","./src/physical-voices.js?v=52":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=52":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=52":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=52":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=52":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=52":"4a1b6c2fc74e290bd715c2829f7caa75141c2bb544af1035828db790597a0c7f","./src/wav.js?v=52":"0fb440d0a96f2938d8a6e065634d760001cc4b6a2eee229c9c7edd61437c7bc2","./src/chord-loop.js?v=52":"7945ee195cc6d8ff7bddc21dc3152a3881fd6aa4cd8206c4c6e2a839cd67e27a","./src/chord-fingering.js?v=52":"8bb4365cab58b39f8480692d30f5a1df7ecec3dc8a600d557671eeb85222f64b","./src/pads.js?v=52":"6f35f6646ab93dfe8f8fac8ce9d20c0a890ffb722e7f08cca9b3efb59a7fc7fa","./src/drums.js?v=52":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=52":"0160dc9e01d685818d412e00c182142e03ba751c3b6a94d4921a4d077c61a8d6","./src/audio-style.js?v=52":"ffeda6d94b248e83399c1ebcea5fdc0ccec1b6175208097b671d15958bf174ba","./src/arranger-transition.js?v=52":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=52":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=52":"6ff125f0f2aca1f652c0671dfa2361f7df4c2fa567722e3bdd49e2a8137d98fb","./src/midi-routing.js?v=52":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=52":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=52":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=52":"f50ecd7f85f10591b776dc675480a19f80fd0290e2b33d9a9dd641378fde6f8d","./src/vocal.js?v=52":"223f7422f08c13a93a7703e67416f82c1a2c36166afac3fef5cd4256e280e903","./src/vocal-fx-dsp.js?v=52":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=52":"cb347b31baf78e12f32d5fe86e5fe37943319ca69027758c25a58992b15cde8f","./src/score.js?v=52":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=52":"f63d25833407e8ba7f8149a189e8bd4941740012777dfc58e29a6465d88ec47d","./src/staff-score.js?v=52":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=52":"3633b6b6fd24da15c86a4c63668d51ef80a03bb78909367f6cea9e0b699d0b01","./src/user-styles.js?v=52":"50ef6ccfb2453d1c22f3dcf4b28a17315d2df4c239d95aa18097739f456985b0","./src/ots.js?v=52":"c218637416fed2ffe467ebe22418b156c36fa4a052a1e7e4f87a02ac101af7a9","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
