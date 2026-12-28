// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=54,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=54','./src/app.js?v=54','./src/keyboard-effects.js?v=54','./src/held-arpeggiator.js?v=54','./src/recording-events.js?v=54','./src/music.js?v=54','./src/audio.js?v=54','./src/grand-piano.js?v=54','./src/expressive-instruments.js?v=54','./src/sustained-voices.js?v=54','./src/output-guard.js?v=54','./src/keybed-input.js?v=54','./src/sample-instruments.js?v=54','./src/sample-fingerprint.js?v=54','./src/multisample.js?v=54','./src/performance-expression.js?v=54','./src/dynamics-insert.js?v=54','./src/sequencer.js?v=54','./src/sequencer-ui.js?v=54','./src/wait-practice.js?v=54','./src/voice-editor.js?v=54','./src/physical-voices.js?v=54','./src/scale-tuning.js?v=54','./src/audio-decks.js?v=54','./src/audio-take.js?v=54','./src/wake-lock.js?v=54','./src/project.js?v=54','./src/wav.js?v=54','./src/chord-loop.js?v=54','./src/chord-fingering.js?v=54','./src/pads.js?v=54','./src/drums.js?v=54','./src/style-creator.js?v=54','./src/audio-style.js?v=54','./src/arranger-transition.js?v=54','./src/style-notes.js?v=54','./src/midi-phrase.js?v=54','./src/midi-routing.js?v=54','./src/midi-clock.js?v=54','./src/registration-memory.js?v=54','./src/setlists.js?v=54','./src/vocal.js?v=54','./src/vocal-fx-dsp.js?v=54','./src/vocal-fx-worklet.js?v=54','./src/score.js?v=54','./src/score-ui.js?v=54','./src/staff-score.js?v=54','./src/staff-ui.js?v=54','./src/user-styles.js?v=54','./src/ots.js?v=54','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"dc65f13a04e4513dae65d3da635a33d79f207fc18c11442360a79eaba8a04f1e","./index.html":"dc65f13a04e4513dae65d3da635a33d79f207fc18c11442360a79eaba8a04f1e","./style.css?v=54":"c3d351854efe53e01116c5b0c72ec5c3875ebb6399169bad0d9aebbf29ceea9f","./src/app.js?v=54":"25662595230c99dce052d4d4e1559d1c2ff3dc78d5f19cad3addfa826ffaa140","./src/keyboard-effects.js?v=54":"e0f55a84f68b7a60da4cc47915c1aed37e3e0753398495b978b4f393f5357e23","./src/held-arpeggiator.js?v=54":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=54":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=54":"a81f5c98af07f2a28ca67ee011e23a8343229c11b24a08bc364b5b0fceb73912","./src/audio.js?v=54":"ee23288412e5f380389a3c2c3dfc3cb5f1c3172b2341df5e32ae11570a2a1f41","./src/grand-piano.js?v=54":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=54":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=54":"8743bf9c1ac823ffded3858b2271e75f4a2f7643c02ee47b3b5be488e618bf9d","./src/output-guard.js?v=54":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=54":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=54":"2cbd61115ca50eb6d3bc1ee3152cf010137a40c17be07bff8242a7662df23665","./src/sample-fingerprint.js?v=54":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=54":"f9e9d2addffd4de384b3d6c8d2d89bd11450462d1f17eee2ada6b96b41691a43","./src/performance-expression.js?v=54":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=54":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=54":"aeaa09ac3e79a8e74fbf85265dd4a890d6f72212d0e2a4596b6d6ae1ae021612","./src/sequencer-ui.js?v=54":"0892f9e18f037f01e433ac0528a819808e279c9ed51c4db5dc23c80adba0d539","./src/wait-practice.js?v=54":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=54":"70f1e1d457ab4dc6b9cc55705be0262b20af5b112550df6df4a2538b9d4efd93","./src/physical-voices.js?v=54":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=54":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=54":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=54":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=54":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=54":"8724d92319b669071e9c4e816c024205b0e7d9bc99d98851aa12786e2fce0105","./src/wav.js?v=54":"3dc1c2a7f69f2a775556e1c5a11845694b4fc964b5e233243912f2c538f28aa0","./src/chord-loop.js?v=54":"03a28f4aaa3775da04f48b4b77513d24b96e927bce6fc29ed063bce04678f81b","./src/chord-fingering.js?v=54":"e93be37aca26876312bcc428d36d68584df46855b199393faa918617cb69a3dc","./src/pads.js?v=54":"88116601ed74fa9d79606aa72b8147c599539035660b9a3f9dbfa37de272bad5","./src/drums.js?v=54":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=54":"df3f8d72f5850c4bfa29e2fbe16328c1a26eaa289aafd1795f00f65871404b47","./src/audio-style.js?v=54":"82176227511feb9e92b071a20d33155532e3fd27bc039f3234ed93aa77014599","./src/arranger-transition.js?v=54":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=54":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=54":"40672408f60da3ae98ebb6db3bbe4d8bbc41f3e3fec104958615fefff06dd3d3","./src/midi-routing.js?v=54":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=54":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=54":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=54":"135cfbe563975f76429ea857cc8be4ba7d8d084a56a1c73db8787507a4be67c2","./src/vocal.js?v=54":"9c77460936cb97610df78ea9e882c19ec625ca47c67b59384f08623f1d0d6e9f","./src/vocal-fx-dsp.js?v=54":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=54":"82ce1cd83eed369de0ee6d5256e95dc78fcdae558486dd23064fb4e895f126a6","./src/score.js?v=54":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=54":"89673bd5a0a2191b22a3b0c44d0ff79d975cde7fc643cd5bc576a9c326624be7","./src/staff-score.js?v=54":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=54":"4b3e390a645ea7a7aae77e5cf9c89da45ba75773958df2f3e25757eb945472b9","./src/user-styles.js?v=54":"62ceca1a1319d70158b77933441899bc9408fb2d9bea95e6afe324cf7be0ba49","./src/ots.js?v=54":"80471158597f47b09d98f43a0b17e896ed6dcbae5f7dd9ce2ebb3c8c79e147c8","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
