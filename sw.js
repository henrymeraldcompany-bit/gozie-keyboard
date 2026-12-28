// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=46,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=46','./src/app.js?v=46','./src/keyboard-effects.js?v=46','./src/recording-events.js?v=46','./src/music.js?v=46','./src/audio.js?v=46','./src/grand-piano.js?v=46','./src/expressive-instruments.js?v=46','./src/output-guard.js?v=46','./src/keybed-input.js?v=46','./src/sample-instruments.js?v=46','./src/sample-fingerprint.js?v=46','./src/multisample.js?v=46','./src/performance-expression.js?v=46','./src/dynamics-insert.js?v=46','./src/sequencer.js?v=46','./src/sequencer-ui.js?v=46','./src/wait-practice.js?v=46','./src/voice-editor.js?v=46','./src/physical-voices.js?v=46','./src/scale-tuning.js?v=46','./src/audio-decks.js?v=46','./src/audio-take.js?v=46','./src/wake-lock.js?v=46','./src/project.js?v=46','./src/wav.js?v=46','./src/chord-loop.js?v=46','./src/chord-fingering.js?v=46','./src/pads.js?v=46','./src/drums.js?v=46','./src/style-creator.js?v=46','./src/audio-style.js?v=46','./src/arranger-transition.js?v=46','./src/style-notes.js?v=46','./src/midi-phrase.js?v=46','./src/midi-routing.js?v=46','./src/midi-clock.js?v=46','./src/registration-memory.js?v=46','./src/setlists.js?v=46','./src/vocal.js?v=46','./src/vocal-fx-dsp.js?v=46','./src/vocal-fx-worklet.js?v=46','./src/score.js?v=46','./src/score-ui.js?v=46','./src/user-styles.js?v=46','./src/ots.js?v=46','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"51802a90eafe2ec3600270913c176dccec30aa7868c2e7c17db3502c7b6c1f2e","./index.html":"51802a90eafe2ec3600270913c176dccec30aa7868c2e7c17db3502c7b6c1f2e","./style.css?v=46":"cf54e4edf70160ec42f0a1413ae423e797235961f37babebab68323fe71368f3","./src/app.js?v=46":"1a9ef2f9622233ec501c013285fd0dd91ea8fbe05310dab6f146ba0d855576f3","./src/keyboard-effects.js?v=46":"266b470cc1737711f46f15902ffce19bd7d57d431fc07180bb927f30f9923657","./src/recording-events.js?v=46":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=46":"1ccedfe8f1d5b20f80c0cece85cbd856eeebcbd45589258d5d35cab261fbeb99","./src/audio.js?v=46":"bdd912b36ca3968762cc4affbfb253583062bd1d4732d35f12bfcace3f73a814","./src/grand-piano.js?v=46":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=46":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/output-guard.js?v=46":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=46":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=46":"49e9fccb0f9e76cb7e68a7f0a53e1124dff4c179e1e1b05a7e657ce8d3a66471","./src/sample-fingerprint.js?v=46":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=46":"8c6473f0531020abc10226619f70923615638cb8a454cedd6c3f34aa30b251a5","./src/performance-expression.js?v=46":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=46":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=46":"57397641996568ea37db207e3dcdf650e977434b2502c7d3621bb83086f057cf","./src/sequencer-ui.js?v=46":"7404a96379f852689580b98ef38fe29fd7a8a7982f6a93377382374e7d885a8e","./src/wait-practice.js?v=46":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=46":"55c63b9a48b8d14f8660875442f5812b8c6b5c0be1ef778a4337651d444a8395","./src/physical-voices.js?v=46":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=46":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=46":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=46":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=46":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=46":"4b6159981ef92da07b1cf8ca97d1167a5300001b9325bf26d49a7192c831d829","./src/wav.js?v=46":"57876d412148fbd18b0338f9b896c3ba6574b8d54c594137ffa05e936bdaf542","./src/chord-loop.js?v=46":"acd688850287e1553430a041f29a6be42490e768b913d6e5e0667788f3000725","./src/chord-fingering.js?v=46":"c3860ab6162eaa9acf97558ac62296bf8dd017804400c2c81322214012cef2a4","./src/pads.js?v=46":"a623c788865555329e54fa379530d70469e13006913bc9ce107db0aa4f92ca53","./src/drums.js?v=46":"3b510c39328f1508db59c4ba51bfb31ca5b40a9f1ba17f8bf5b5f3d90bcca7c8","./src/style-creator.js?v=46":"86c1875365780375d4109b540dd6235d2ada5ec324511974f7173aec27e46fd5","./src/audio-style.js?v=46":"7ec75c8fdff62231da1ff3effe2632cbc5bb834dd2cae5612f6cbedc1c85e6d9","./src/arranger-transition.js?v=46":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=46":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=46":"9410b87cb8a816b1857138556194db979e2de4fd02629e32480d97b9f7b942f1","./src/midi-routing.js?v=46":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=46":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=46":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=46":"753665749e6e7b78f70cde0abc4cb63ef5a12c2945a897ac2bfcda551613992d","./src/vocal.js?v=46":"e834f72fd2e676b5336be481c835f4fcf4b99aca38c8ab9a1da34194d5832efc","./src/vocal-fx-dsp.js?v=46":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=46":"f7b3275b5560a99f5eb7c25abf5153d6feda12970086d015a6075344bda0a48b","./src/score.js?v=46":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=46":"ea46cf796cf7abcdf1a0481da2817dd1208e9551830d2482036f339d89cc70b6","./src/user-styles.js?v=46":"0064f23d2e4764c5beaed933a49f2b0e8264b203c82114355f188d91f1a968f3","./src/ots.js?v=46":"3c8cb38f8ad37765cddaca2d1e4a0ff6fd8d23033feec1e1b8131eaff7b28a8d","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
