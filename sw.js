// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=58,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=58','./src/app.js?v=58','./src/keyboard-effects.js?v=58','./src/held-arpeggiator.js?v=58','./src/recording-events.js?v=58','./src/music.js?v=58','./src/audio.js?v=58','./src/grand-piano.js?v=58','./src/expressive-instruments.js?v=58','./src/sustained-voices.js?v=58','./src/output-guard.js?v=58','./src/keybed-input.js?v=58','./src/sample-instruments.js?v=58','./src/sample-fingerprint.js?v=58','./src/multisample.js?v=58','./src/performance-expression.js?v=58','./src/dynamics-insert.js?v=58','./src/sequencer.js?v=58','./src/sequencer-ui.js?v=58','./src/wait-practice.js?v=58','./src/voice-editor.js?v=58','./src/physical-voices.js?v=58','./src/scale-tuning.js?v=58','./src/audio-decks.js?v=58','./src/audio-take.js?v=58','./src/wake-lock.js?v=58','./src/project.js?v=58','./src/wav.js?v=58','./src/chord-loop.js?v=58','./src/chord-fingering.js?v=58','./src/pads.js?v=58','./src/drums.js?v=58','./src/style-creator.js?v=58','./src/audio-style.js?v=58','./src/arranger-transition.js?v=58','./src/style-notes.js?v=58','./src/midi-phrase.js?v=58','./src/midi-routing.js?v=58','./src/midi-clock.js?v=58','./src/registration-memory.js?v=58','./src/setlists.js?v=58','./src/vocal.js?v=58','./src/vocal-fx-dsp.js?v=58','./src/vocal-fx-worklet.js?v=58','./src/score.js?v=58','./src/score-ui.js?v=58','./src/staff-score.js?v=58','./src/staff-ui.js?v=58','./src/user-styles.js?v=58','./src/ots.js?v=58','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"b2cf439421e76609b3f068ae2880fbe725d3b96e1e2f6064a0d53556c9e60ea8","./index.html":"b2cf439421e76609b3f068ae2880fbe725d3b96e1e2f6064a0d53556c9e60ea8","./style.css?v=58":"42fef57defd0cb0f8d0fede60c71749846f78f2e643de227a72a9d21ba82907b","./src/app.js?v=58":"59dfa71a1ccba3d535732e1d8a67385e75ff0fd30d29a3be9263d91294ed0e40","./src/keyboard-effects.js?v=58":"f8bd8ce42fbc4079e6aaa6280d82963dc53a7fcf3e0f85db76659cc91d104fd4","./src/held-arpeggiator.js?v=58":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=58":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=58":"95e3758d2c74648f4055adb10a2c268e0feef65f2808a0f2d1082a4e11a1d489","./src/audio.js?v=58":"74b1b51eafd35282a212c5461a12cafeb82e07757a26de690df8a066abe00b13","./src/grand-piano.js?v=58":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=58":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=58":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=58":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=58":"725dc24957e0ab66801fc629c6390340ed309b8bc91c391553979f940725ddcb","./src/sample-instruments.js?v=58":"51b5d0780379f697fd92acc2dd3c8e5ae2c5ffd5e2f73180e8b3b0724504a7d3","./src/sample-fingerprint.js?v=58":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=58":"0006343b961cb67af47c958cd7bcf00685f1763f727246a1f14411e069ac880e","./src/performance-expression.js?v=58":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=58":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=58":"ebfbbe6bd1605629572d9b42a58e79262944834a00c1e2302facc8f90470d15d","./src/sequencer-ui.js?v=58":"66221e99553d2e0f22603d652df352325f808dd2cd920659fd270edbdd7a1aa3","./src/wait-practice.js?v=58":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=58":"cebffe5abc35cd911a4791bbcaf01c9edf4873b9b31eb718a49c60419d8fa108","./src/physical-voices.js?v=58":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=58":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=58":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=58":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=58":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=58":"b80d7a3e6b6719fe96b41c0b310ff255d107db3827149c15bb253f14dbce1707","./src/wav.js?v=58":"f48c6acc7fe65eea9636be4790943185b989e89b1ae711a8939eba48bf10513d","./src/chord-loop.js?v=58":"c746d17bacedb8e798867d295f688eb4a5593d134c3d199e4f13d9c991b6e18d","./src/chord-fingering.js?v=58":"3755a1b5860154954a29e7189d13af1d8769ee6b3431f3d582b7f24bd935c9c6","./src/pads.js?v=58":"809a09b55391838590f64d0ada3e7835de0d692f79d635d9669a05a29a4390c8","./src/drums.js?v=58":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=58":"87e6354ad859770f48de0e7413e1d8b6831dca30f68fa7cd6895181482c78fb3","./src/audio-style.js?v=58":"5159d32fe43219350ec47fa54932616b5ace6db3696ed1743ca2be35575c0b61","./src/arranger-transition.js?v=58":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=58":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=58":"f3114aad3bebd487e6e0dd7c316586bfa6b2fe06f89060f601c32bd942ecade3","./src/midi-routing.js?v=58":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=58":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=58":"c00aa04a164f881b42d3120e432ae4790c05f229d9411e841f141d711a385ed2","./src/setlists.js?v=58":"3af40401c47b73a628a729c06f256e950a4cb471264e21dc79161715219317a7","./src/vocal.js?v=58":"c2e68df2aced2b67c6d696ab43e5de193b595efec73eb1bf39c211f672b0a316","./src/vocal-fx-dsp.js?v=58":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=58":"cfd060eed5a070d7383cedb527538efd7c1ee9fd208c00bffd3962b34bc9cbd4","./src/score.js?v=58":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=58":"9db68837210f5d5b1b31c60405a61412107824f53f0783bfe7ceb67cba2ed11b","./src/staff-score.js?v=58":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=58":"b76314d5e86b02298ce6eee56ade6dd9ce680fa6b48e99abb0be75684aa43f9b","./src/user-styles.js?v=58":"0e21d2da61394746736463229d5996b216dabb4a2d24a02ed9a4ef6d9ba9f86f","./src/ots.js?v=58":"332422e279cc83d0908a48119a2db411f560fe4fcfe70471cd2e21535ab620a9","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
