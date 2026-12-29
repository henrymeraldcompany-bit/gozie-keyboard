// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=63,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=63','./src/app.js?v=63','./src/keyboard-effects.js?v=63','./src/held-arpeggiator.js?v=63','./src/recording-events.js?v=63','./src/music.js?v=63','./src/audio.js?v=63','./src/grand-piano.js?v=63','./src/expressive-instruments.js?v=63','./src/sustained-voices.js?v=63','./src/output-guard.js?v=63','./src/keybed-input.js?v=63','./src/sample-instruments.js?v=63','./src/sample-fingerprint.js?v=63','./src/multisample.js?v=63','./src/performance-expression.js?v=63','./src/dynamics-insert.js?v=63','./src/sequencer.js?v=63','./src/sequencer-ui.js?v=63','./src/wait-practice.js?v=63','./src/voice-editor.js?v=63','./src/physical-voices.js?v=63','./src/scale-tuning.js?v=63','./src/audio-decks.js?v=63','./src/audio-take.js?v=63','./src/wake-lock.js?v=63','./src/project.js?v=63','./src/wav.js?v=63','./src/chord-loop.js?v=63','./src/chord-fingering.js?v=63','./src/pads.js?v=63','./src/drums.js?v=63','./src/style-creator.js?v=63','./src/audio-style.js?v=63','./src/arranger-transition.js?v=63','./src/style-notes.js?v=63','./src/midi-phrase.js?v=63','./src/midi-routing.js?v=63','./src/midi-clock.js?v=63','./src/registration-memory.js?v=63','./src/setlists.js?v=63','./src/vocal.js?v=63','./src/vocal-fx-dsp.js?v=63','./src/vocal-fx-worklet.js?v=63','./src/score.js?v=63','./src/score-ui.js?v=63','./src/staff-score.js?v=63','./src/staff-ui.js?v=63','./src/user-styles.js?v=63','./src/ots.js?v=63','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"7b4f708359393cccb5da2d5e8fef854f45367d3802c6f573b0b9cbdf3379cc66","./index.html":"7b4f708359393cccb5da2d5e8fef854f45367d3802c6f573b0b9cbdf3379cc66","./style.css?v=63":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=63":"cfc26081a8840881f2c6ab77b15c49549425e49798973569dd95aefdfbefa40d","./src/keyboard-effects.js?v=63":"869c0314a558bca9c0cf0c3c7ee2695d8a5302619b7e54f5b292a621d29b5688","./src/held-arpeggiator.js?v=63":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=63":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=63":"4369063f8bc6505b0f967356e66300e062d7dd32051de1d1fa06b134fbbaa7ad","./src/audio.js?v=63":"187cee4febca569cf3eb69c943618230014bb82f2bc94b50ac982458770a162f","./src/grand-piano.js?v=63":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=63":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=63":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=63":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=63":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=63":"902ba91df8e000992e4bb722f003713f20fe6ad2e87bd25055b0c33377562aae","./src/sample-fingerprint.js?v=63":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=63":"27d16c2845e6721e29ad99df2a18ad4bab5819def7d7e688f8fb22d49eebee5f","./src/performance-expression.js?v=63":"306df1c86234bf9565880bc98378e4208576301dfac1867610a1b1c34965cd7b","./src/dynamics-insert.js?v=63":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=63":"4a10d4fd656cb792d458ed13d63b39d2711701feb412c447f2c5972d7557b814","./src/sequencer-ui.js?v=63":"cf8b35b5c29a77c188e1734a201d1953ee1cba6b7a0ee010a76672c9541ad569","./src/wait-practice.js?v=63":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=63":"572ae30880d863f320c82c73fa2eb47322736fd109f1a8ed2679c0cd916c9057","./src/physical-voices.js?v=63":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=63":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=63":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=63":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=63":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=63":"045f097c58dddb5fe0311c48d19bbc6ca48ad011d829e76aaa28f9115f072def","./src/wav.js?v=63":"d04a7eafa2de7e77e547678fe51dde1ef3224504fb524919fc26335c78c31b60","./src/chord-loop.js?v=63":"4c7b36e40508f4d69a3cfd8f4b484092a461877085aa380f1e79071d92fab227","./src/chord-fingering.js?v=63":"3738f4abbd21b46a2ffec6990e6628ec53184f861e6063342c0f5e00249d4fd2","./src/pads.js?v=63":"4325f5cfef63512b1751890115e90d5d217fbba240f470f82b91f970c5e1c68b","./src/drums.js?v=63":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=63":"2eb7f09abf3175e42094ef157aad91ef5a5d061a7d0c3f8bd10d64b44d344526","./src/audio-style.js?v=63":"73daf05c54fb78f9efe1da9573ea7bd160623ce1ba5ec8f71fbe45b79352ab94","./src/arranger-transition.js?v=63":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=63":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=63":"e81b3c46e2852d7a40a3152cd8af4182d0bbf8faa79fceb55ec23f14a4d2cbbc","./src/midi-routing.js?v=63":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=63":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=63":"94201f9bea2d1d52baae157030c4b21bb531a3678451b51b3a436cd874eab271","./src/setlists.js?v=63":"855fea1687f1c0eacd03497d7bf6d9ffc2d1b1bc60cc5d8ac24249cd402be3f0","./src/vocal.js?v=63":"8eb68ba03f24a5e509bc18f158e9f3f011fea86bc0e29f7fc2b72883b9d580f7","./src/vocal-fx-dsp.js?v=63":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=63":"bab529f22f8ce224fee29aacf15c63348d1c01d39df7e77540ee73565ad4f21c","./src/score.js?v=63":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=63":"a7472958594c1855b41680eebcf7915a3cdf76ee0fc51e30899a65d3ca1af373","./src/staff-score.js?v=63":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=63":"2e3f5e916a43a4a87ffdedc4e3429be025b2042a5f0450f1f80abfb507326b99","./src/user-styles.js?v=63":"85a6b2ae873ffb0ba49c5b6cba48e295a2682b2360aee9227bbf25d6afca782a","./src/ots.js?v=63":"73cad836d3a29766f25a0f61efcb63c3fcce1a6d9af1a190575730dedbf8c425","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
