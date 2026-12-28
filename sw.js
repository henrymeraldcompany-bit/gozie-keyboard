// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=55,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=55','./src/app.js?v=55','./src/keyboard-effects.js?v=55','./src/held-arpeggiator.js?v=55','./src/recording-events.js?v=55','./src/music.js?v=55','./src/audio.js?v=55','./src/grand-piano.js?v=55','./src/expressive-instruments.js?v=55','./src/sustained-voices.js?v=55','./src/output-guard.js?v=55','./src/keybed-input.js?v=55','./src/sample-instruments.js?v=55','./src/sample-fingerprint.js?v=55','./src/multisample.js?v=55','./src/performance-expression.js?v=55','./src/dynamics-insert.js?v=55','./src/sequencer.js?v=55','./src/sequencer-ui.js?v=55','./src/wait-practice.js?v=55','./src/voice-editor.js?v=55','./src/physical-voices.js?v=55','./src/scale-tuning.js?v=55','./src/audio-decks.js?v=55','./src/audio-take.js?v=55','./src/wake-lock.js?v=55','./src/project.js?v=55','./src/wav.js?v=55','./src/chord-loop.js?v=55','./src/chord-fingering.js?v=55','./src/pads.js?v=55','./src/drums.js?v=55','./src/style-creator.js?v=55','./src/audio-style.js?v=55','./src/arranger-transition.js?v=55','./src/style-notes.js?v=55','./src/midi-phrase.js?v=55','./src/midi-routing.js?v=55','./src/midi-clock.js?v=55','./src/registration-memory.js?v=55','./src/setlists.js?v=55','./src/vocal.js?v=55','./src/vocal-fx-dsp.js?v=55','./src/vocal-fx-worklet.js?v=55','./src/score.js?v=55','./src/score-ui.js?v=55','./src/staff-score.js?v=55','./src/staff-ui.js?v=55','./src/user-styles.js?v=55','./src/ots.js?v=55','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"f20f05bea242b1e4e9942eefaf4f0c2b3c2057210decc0b8fb1f9d90a24ea357","./index.html":"f20f05bea242b1e4e9942eefaf4f0c2b3c2057210decc0b8fb1f9d90a24ea357","./style.css?v=55":"c3d351854efe53e01116c5b0c72ec5c3875ebb6399169bad0d9aebbf29ceea9f","./src/app.js?v=55":"bcc732ffc56c1e5eaf03e1454151e9c44f9a365a0fea6e29c2d2939c81cbc240","./src/keyboard-effects.js?v=55":"246bbaa8528083b0b58f8def1697b82d48372abac0d202bedb29f4b30af29646","./src/held-arpeggiator.js?v=55":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=55":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=55":"3428c9b9b4f7abaf0f44fd6c813a65c9f3caa605e6334fcb2336a0e9a6558230","./src/audio.js?v=55":"b29010b6e33808397ef945812385e038cbac676a38f237a37014b82e9b39fe9e","./src/grand-piano.js?v=55":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=55":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=55":"bba6e9aa306af53ba87ab7c9b22b78d4a49592bc79703ef50713d75240998b02","./src/output-guard.js?v=55":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=55":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=55":"8f93610e64c92401ce68404c632b53eabac6d73f01f64a5ba5c9df0e1996b3a7","./src/sample-fingerprint.js?v=55":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=55":"979bdac028ad956aa1afaeeb5779c2a067e82de0937363c8d205e944695317f2","./src/performance-expression.js?v=55":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=55":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=55":"2ed1151b3f6682ea1eff3431570ebb48183b5f4f874a120290812795d2cb17aa","./src/sequencer-ui.js?v=55":"2319d80aacebb9ae03e2197cdcd94042aa55f23ba77e4affd3ec8074aeab06cd","./src/wait-practice.js?v=55":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=55":"ef330d64c297d2c7c7358dbb8e246a8e70f1f49b194daf4760263d9e0154717d","./src/physical-voices.js?v=55":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=55":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=55":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=55":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=55":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=55":"6146a9dc6e1db84b2e5880770d702a96b0b7fad96cbafcebd97aef51cc8f2236","./src/wav.js?v=55":"1757dcc36feadb9fa5f3f9c427665a947597862fe44b4f0d6ac00685608119bb","./src/chord-loop.js?v=55":"f766980476d63ef6faa6bea6771c7fc4006a7161d5a2b9c54db72eae72afc504","./src/chord-fingering.js?v=55":"a83b6782d442b5b445d5aab3eb1d68d49fc624384124988523b7e31882e7c2e7","./src/pads.js?v=55":"e5dd685a37230ee4c5a11d7131c5f44dedb18825610ec2a1375bcc1de7cff40a","./src/drums.js?v=55":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=55":"6819e9a8fb27d47ae75849641724826921a7ede90f872479ee424e4b2ea19ecd","./src/audio-style.js?v=55":"bf3d440147e4eb0d0bc974b8a445bcfbf182ad628d75a99974da8cd09518524a","./src/arranger-transition.js?v=55":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=55":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=55":"cc7754b2ca994d9ad2959f1afeba1103460a142b8f61cc97c29e175556a71838","./src/midi-routing.js?v=55":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=55":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=55":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=55":"eb6a1259b636409eb1f167872ba79fa48bd6d688e53235f259dafc8663990348","./src/vocal.js?v=55":"b3db7f2b44c73e9cb0469b1c4b7bfba36438b9086a9e3f5f190aa9557abff396","./src/vocal-fx-dsp.js?v=55":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=55":"13e2c1bd711ef1d7fb44a26891641c845f301f6125ea82a655e3dd87ae2338df","./src/score.js?v=55":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=55":"7af65a94a2238ca63bbb1b8012a284685c5067b877c0ff1bf98884075a5f2f4f","./src/staff-score.js?v=55":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=55":"523384da58fac68b3075a663d7f355fdbd492161006eee9d6eadc32e6dd7fc78","./src/user-styles.js?v=55":"3ca1b597d08bd50b92e7e107163d5c3bb81298075321594a5ecc47c5df9f48f1","./src/ots.js?v=55":"b69331270dcc5a4cbb65cc3ffa7da70f16854ffc8fc7c66bc231d80dae2a6053","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
