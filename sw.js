// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=53,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=53','./src/app.js?v=53','./src/keyboard-effects.js?v=53','./src/held-arpeggiator.js?v=53','./src/recording-events.js?v=53','./src/music.js?v=53','./src/audio.js?v=53','./src/grand-piano.js?v=53','./src/expressive-instruments.js?v=53','./src/sustained-voices.js?v=53','./src/output-guard.js?v=53','./src/keybed-input.js?v=53','./src/sample-instruments.js?v=53','./src/sample-fingerprint.js?v=53','./src/multisample.js?v=53','./src/performance-expression.js?v=53','./src/dynamics-insert.js?v=53','./src/sequencer.js?v=53','./src/sequencer-ui.js?v=53','./src/wait-practice.js?v=53','./src/voice-editor.js?v=53','./src/physical-voices.js?v=53','./src/scale-tuning.js?v=53','./src/audio-decks.js?v=53','./src/audio-take.js?v=53','./src/wake-lock.js?v=53','./src/project.js?v=53','./src/wav.js?v=53','./src/chord-loop.js?v=53','./src/chord-fingering.js?v=53','./src/pads.js?v=53','./src/drums.js?v=53','./src/style-creator.js?v=53','./src/audio-style.js?v=53','./src/arranger-transition.js?v=53','./src/style-notes.js?v=53','./src/midi-phrase.js?v=53','./src/midi-routing.js?v=53','./src/midi-clock.js?v=53','./src/registration-memory.js?v=53','./src/setlists.js?v=53','./src/vocal.js?v=53','./src/vocal-fx-dsp.js?v=53','./src/vocal-fx-worklet.js?v=53','./src/score.js?v=53','./src/score-ui.js?v=53','./src/staff-score.js?v=53','./src/staff-ui.js?v=53','./src/user-styles.js?v=53','./src/ots.js?v=53','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"75021160720bcebd9efbaf6a75aa8a04ac68adb74158e25e1e6afc171922e5c3","./index.html":"75021160720bcebd9efbaf6a75aa8a04ac68adb74158e25e1e6afc171922e5c3","./style.css?v=53":"c3d351854efe53e01116c5b0c72ec5c3875ebb6399169bad0d9aebbf29ceea9f","./src/app.js?v=53":"51053002de285dbf35a239c577d1d37a5c084680838e9522e1c97e0cc28dac3c","./src/keyboard-effects.js?v=53":"a5537441202946ccd54754aa2d598744368117c96050d015666e6a8949dc56a4","./src/held-arpeggiator.js?v=53":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=53":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=53":"06eafcd21d1e2e36a7bd85ae8f939ec4dbd6b24e9b411481bd17d0546beafe3c","./src/audio.js?v=53":"abad1a76c8cb5ac7b24f45fa6ebb7c1f8931a96b2901f7d77a9e01feddd9422b","./src/grand-piano.js?v=53":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=53":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=53":"8743bf9c1ac823ffded3858b2271e75f4a2f7643c02ee47b3b5be488e618bf9d","./src/output-guard.js?v=53":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=53":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=53":"7ae8fab73bf386cbf36675629ee64ebe4f6b3560975927ff56a5f5f9f57cf51c","./src/sample-fingerprint.js?v=53":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=53":"79be9925e7f62e2c2a8325188ecc6f00c562ae58d03ab38aed04c81a0ecd5e12","./src/performance-expression.js?v=53":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=53":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=53":"60e09e6dd9ee1ac845b3d92604f3528faee80934d7e8f62283a7f5369f049ff4","./src/sequencer-ui.js?v=53":"14184487096706c1f7882665637ff855beefbb729bf4334a9a0aa73db8582ec4","./src/wait-practice.js?v=53":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=53":"e0266cc827019690b2d4b7439c06e13a75d506179a36d471d1ee099b14d8786f","./src/physical-voices.js?v=53":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=53":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=53":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=53":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=53":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=53":"d4deaeccb56b6fcf80513d1a539d9cbbcda6741678c03c645631911afc2a9565","./src/wav.js?v=53":"2d27594cc666fdae0ad70cb07b12732fff30a0f054a788103b03412947ec64b8","./src/chord-loop.js?v=53":"1b47aa91c48f4b36cb9ffa0b83f41b92a6449e49992b9572dfb130430256d925","./src/chord-fingering.js?v=53":"8ee09cbc8f79b5813c78031c95ea3182248e726ab1efd5464873b91cd47dc91f","./src/pads.js?v=53":"315ce573d9ff562b7f47948ee87be068671f93b2eba15a1867be85354c8aa21d","./src/drums.js?v=53":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=53":"004dd9c26e14a35524fb224ef263fd46ef72b5e2bf4657d56c8c683aaa17004c","./src/audio-style.js?v=53":"00aa7db4b4fb40d049a189b0d9f336208b808b31ab3ebac77a816d407682b9f9","./src/arranger-transition.js?v=53":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=53":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=53":"c76ae8cf224d8c3a0154fec7ccf65ef50a7595bd01cca9c1f12c002429b2d64d","./src/midi-routing.js?v=53":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=53":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=53":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=53":"56c68e90c5cf0791907e0916bb89d8fc7ffe2e02e7d5bb53328efa8278cca59a","./src/vocal.js?v=53":"b000e3deb70a24f5e3ea438e57a1f89e3c6b40de46c332e424fef3c4294c5b78","./src/vocal-fx-dsp.js?v=53":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=53":"37dc5a78ee0d2891c388ae66ac27da05c3baeb2df2be3a94ba038a91a777aa7f","./src/score.js?v=53":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=53":"20c5b6258820cf46c1f885080580074a5feb75a31b22710750768e5253da03e4","./src/staff-score.js?v=53":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=53":"ec5fdf300292aac9dc43d5cfd9a5bb05c3b437418806b56daea74961e98f9bbf","./src/user-styles.js?v=53":"4a17d52cd80df523a2c573e6035ddebe3a112c5e0622dc815baef47d51900078","./src/ots.js?v=53":"14258b9ffe2993118eb5e6fc246390d48de4f40de09f3f42c71f35499cde4f51","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
