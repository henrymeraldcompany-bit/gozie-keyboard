// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=61,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=61','./src/app.js?v=61','./src/keyboard-effects.js?v=61','./src/held-arpeggiator.js?v=61','./src/recording-events.js?v=61','./src/music.js?v=61','./src/audio.js?v=61','./src/grand-piano.js?v=61','./src/expressive-instruments.js?v=61','./src/sustained-voices.js?v=61','./src/output-guard.js?v=61','./src/keybed-input.js?v=61','./src/sample-instruments.js?v=61','./src/sample-fingerprint.js?v=61','./src/multisample.js?v=61','./src/performance-expression.js?v=61','./src/dynamics-insert.js?v=61','./src/sequencer.js?v=61','./src/sequencer-ui.js?v=61','./src/wait-practice.js?v=61','./src/voice-editor.js?v=61','./src/physical-voices.js?v=61','./src/scale-tuning.js?v=61','./src/audio-decks.js?v=61','./src/audio-take.js?v=61','./src/wake-lock.js?v=61','./src/project.js?v=61','./src/wav.js?v=61','./src/chord-loop.js?v=61','./src/chord-fingering.js?v=61','./src/pads.js?v=61','./src/drums.js?v=61','./src/style-creator.js?v=61','./src/audio-style.js?v=61','./src/arranger-transition.js?v=61','./src/style-notes.js?v=61','./src/midi-phrase.js?v=61','./src/midi-routing.js?v=61','./src/midi-clock.js?v=61','./src/registration-memory.js?v=61','./src/setlists.js?v=61','./src/vocal.js?v=61','./src/vocal-fx-dsp.js?v=61','./src/vocal-fx-worklet.js?v=61','./src/score.js?v=61','./src/score-ui.js?v=61','./src/staff-score.js?v=61','./src/staff-ui.js?v=61','./src/user-styles.js?v=61','./src/ots.js?v=61','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"096f023502fdcb0ff692857207769ea3e7704d1c6d7adf648eb4b3a8b20ad4eb","./index.html":"096f023502fdcb0ff692857207769ea3e7704d1c6d7adf648eb4b3a8b20ad4eb","./style.css?v=61":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=61":"2922dcd6211a4a7bc52ffd70fd1b8b566efa8bbdcc62b0466c675973d4c78650","./src/keyboard-effects.js?v=61":"d620778b40d3a2a9a37f450646b1e2f92b20e2bd4959ff52a246484f82b2ce67","./src/held-arpeggiator.js?v=61":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=61":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=61":"4a7b8bea413528fc30bc18456f29e5d9db7f9552a8dabeed614be38f993b1fd4","./src/audio.js?v=61":"62a7f872da843e912fbfb10ac8f84d241bde709f08fdafa415a9dd25c7f4be4c","./src/grand-piano.js?v=61":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=61":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=61":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=61":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=61":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=61":"a412685ce4aa05fa7b318472d708dde153a22bf5e353dbdb7d2adb76664c5709","./src/sample-fingerprint.js?v=61":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=61":"82fe84b37db3ae4c9cf3a2d26d92f907eef9bb3af0f837b626d0337fdbfbc36c","./src/performance-expression.js?v=61":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=61":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=61":"009fbae8f1a232d0ff2337586d78ad566e5bb8d8a520c1cec1b7d835620e03d2","./src/sequencer-ui.js?v=61":"e4eb65abc95b9c9b945aab9cca3d7942a7993ae8212cc8bfce9905951e864095","./src/wait-practice.js?v=61":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=61":"f820db98966484ec440937d22e159f9d7026b22d14a30bf3db6f6629d6ce7ccb","./src/physical-voices.js?v=61":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=61":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=61":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=61":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=61":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=61":"ca1337ce9f8e11982b872f3f6d90f17aa40102a98312690f6c47d98ba66d644f","./src/wav.js?v=61":"76c04bae1abf290778636ce5ebb6f059b4fc99054987944ed045890caf473e69","./src/chord-loop.js?v=61":"d9fe7411c431e8a651fcd02d6c609a3f10eba0f26a037e5bf0b6f09b32be6449","./src/chord-fingering.js?v=61":"4053a613d1a8cf2f3fdb0dccdb3a99e0d9eabddaed666ef442ebd4f644164c34","./src/pads.js?v=61":"9c7d84aae512453fe76489355a784d4443d8255caad652844492479dab4fe095","./src/drums.js?v=61":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=61":"fc5a34a0d8ab63670ad1fd10d14bb5a34920e8873b4a42c67030bc96d853b6ae","./src/audio-style.js?v=61":"87fa487ffb108a1cd4a9f5f2087fc8d4b2ec3974f3fc97e5bb3549581414e5c3","./src/arranger-transition.js?v=61":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=61":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=61":"a757a6dafa110efb3a2a3b54eb842b8dcba6f1240e9326a77aff88a40fc72b31","./src/midi-routing.js?v=61":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=61":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=61":"675393603acf2e195fb8ce9b96b77f9b5ee4330084410886e5f0988f4d98e51b","./src/setlists.js?v=61":"bceaaa1318083d5363a86a556038d9554bab3e96c2dd381f1b90aeb82058a587","./src/vocal.js?v=61":"2a2c7e05e34fb0db3e2270fcb8b629a73de995857ca6a9d400a5862ca7caefb6","./src/vocal-fx-dsp.js?v=61":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=61":"3c34f79c571107ad8e14ce0d356c571ece01a2c8834d2965e96b1c71d3d352a7","./src/score.js?v=61":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=61":"ba842cd3e06730965c271ae11583fcaf1c1d74a18187365e51f375701d100aec","./src/staff-score.js?v=61":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=61":"0c3c9e4f21f80011f54ec6396d272bbf13ae2ea3279735f4062b485033057947","./src/user-styles.js?v=61":"9651ed60d50e069bfd34e38e9bf08a3d1926eb360cfc09721be5c1b56b6b412f","./src/ots.js?v=61":"eae8cefcbf48461a6e47d48fa27bf3baf9a94f630f1a8b98927497e8ee5cca71","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
