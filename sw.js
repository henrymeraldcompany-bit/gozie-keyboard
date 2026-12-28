// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=56,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=56','./src/app.js?v=56','./src/keyboard-effects.js?v=56','./src/held-arpeggiator.js?v=56','./src/recording-events.js?v=56','./src/music.js?v=56','./src/audio.js?v=56','./src/grand-piano.js?v=56','./src/expressive-instruments.js?v=56','./src/sustained-voices.js?v=56','./src/output-guard.js?v=56','./src/keybed-input.js?v=56','./src/sample-instruments.js?v=56','./src/sample-fingerprint.js?v=56','./src/multisample.js?v=56','./src/performance-expression.js?v=56','./src/dynamics-insert.js?v=56','./src/sequencer.js?v=56','./src/sequencer-ui.js?v=56','./src/wait-practice.js?v=56','./src/voice-editor.js?v=56','./src/physical-voices.js?v=56','./src/scale-tuning.js?v=56','./src/audio-decks.js?v=56','./src/audio-take.js?v=56','./src/wake-lock.js?v=56','./src/project.js?v=56','./src/wav.js?v=56','./src/chord-loop.js?v=56','./src/chord-fingering.js?v=56','./src/pads.js?v=56','./src/drums.js?v=56','./src/style-creator.js?v=56','./src/audio-style.js?v=56','./src/arranger-transition.js?v=56','./src/style-notes.js?v=56','./src/midi-phrase.js?v=56','./src/midi-routing.js?v=56','./src/midi-clock.js?v=56','./src/registration-memory.js?v=56','./src/setlists.js?v=56','./src/vocal.js?v=56','./src/vocal-fx-dsp.js?v=56','./src/vocal-fx-worklet.js?v=56','./src/score.js?v=56','./src/score-ui.js?v=56','./src/staff-score.js?v=56','./src/staff-ui.js?v=56','./src/user-styles.js?v=56','./src/ots.js?v=56','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"8b0c0862e3e7d003bdb3d02cfc0808300f178cfb7aae42d0c4c70b2a117cc0ac","./index.html":"8b0c0862e3e7d003bdb3d02cfc0808300f178cfb7aae42d0c4c70b2a117cc0ac","./style.css?v=56":"c3d351854efe53e01116c5b0c72ec5c3875ebb6399169bad0d9aebbf29ceea9f","./src/app.js?v=56":"1701f52a1a226fdb9a6fbdd4779644e28f5c239613d444c764b15a7547f2f29c","./src/keyboard-effects.js?v=56":"c160d3547b8092d7823cb30b12dde74d5ed7348469898909450d6240301c2c95","./src/held-arpeggiator.js?v=56":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=56":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=56":"95640a289b53f5ae9fa963a0b1238f6e9cffdf489c35287aabd806bec73220fc","./src/audio.js?v=56":"5dbda9c62b7c81a55095dcf1c829e8f685ed6160b42b09925db8c289d05baaf2","./src/grand-piano.js?v=56":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=56":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=56":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=56":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=56":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=56":"6419c61ec7acb430b77ff5871c96949184a0d5f7e8da8a0d0a4a12eea7cf5d6b","./src/sample-fingerprint.js?v=56":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=56":"4b0caec69db3be5501831206f352b6a0b2229d39319ce2e8586f8f96633c9aff","./src/performance-expression.js?v=56":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=56":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=56":"1e5895b64c2e3ce38e27e2896944320f724e1df9719744f4e6b26563fcc453f3","./src/sequencer-ui.js?v=56":"7e5e1934d05f85bd3bd8d0b45aa27a33bc654bb74db0574f18101002eaa42a48","./src/wait-practice.js?v=56":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=56":"21b491cb96730de0952b71af810ce04ce626476fef78b26ac59b4046ce2e89d2","./src/physical-voices.js?v=56":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=56":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=56":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=56":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=56":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=56":"31307a95de98de821bf9c2ab69db1d156ced27ffa8da7316d9b29ed91ee56372","./src/wav.js?v=56":"4d0fdfd1f8cdda8f0ce52ad83e4407eb4a757910c68881b5fede56b99d4b9dca","./src/chord-loop.js?v=56":"602f701c54d3f93e8b2fcabac591dd2443412f92ec747c143989af2e3e84b648","./src/chord-fingering.js?v=56":"61d28e79083773bca942d2e55e72173c12bfd0e6453f482cd12c14b435a67ca0","./src/pads.js?v=56":"0e8908344d9f387a6706231a714ecf21402f6b00d3cd7b7a996f2dac078305e8","./src/drums.js?v=56":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=56":"e4062c9598759678eaa4c5cb0447350299676ff243a0f90b765b91351003902a","./src/audio-style.js?v=56":"748d41537b5daf85cc7e279ea7bf8fcbb59dd820a97c9d5a08ed280ca8a74731","./src/arranger-transition.js?v=56":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=56":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=56":"c128e245a4eca7b7b60466fe9c05d711fae66e9e492f81bbbb8b10a0aeda06d9","./src/midi-routing.js?v=56":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=56":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=56":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=56":"ecc2f710c4ffbc4e49c36ae5e2c4515e47b2dd62dfec134c8131eb31e2a4e7d1","./src/vocal.js?v=56":"cc8fc2f2e0789c291e1f8f1e075b4b87a4454c8af2ac9b7fe2ffaa9335144049","./src/vocal-fx-dsp.js?v=56":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=56":"c6df02aaef3505a00ea7def075239a38925f46ab803379b7a953ee67fa4a5dc8","./src/score.js?v=56":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=56":"363166dabe778d3defe5e105aff597cb56c3685c2f82c07c80e23c64852edc62","./src/staff-score.js?v=56":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=56":"757d682a3d457bb26adeaf38e57142461d4f0c81a0abc1aa54e3e35af90d7946","./src/user-styles.js?v=56":"67bb78a42246ceca1a63e262d5f11da5139a34faa472173fdb5951d738c9f4c4","./src/ots.js?v=56":"b0fe99100ef4d73547fc2ee86a520df62a00a49e9e8e39170b40949e7679ff55","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
