// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=60,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=60','./src/app.js?v=60','./src/keyboard-effects.js?v=60','./src/held-arpeggiator.js?v=60','./src/recording-events.js?v=60','./src/music.js?v=60','./src/audio.js?v=60','./src/grand-piano.js?v=60','./src/expressive-instruments.js?v=60','./src/sustained-voices.js?v=60','./src/output-guard.js?v=60','./src/keybed-input.js?v=60','./src/sample-instruments.js?v=60','./src/sample-fingerprint.js?v=60','./src/multisample.js?v=60','./src/performance-expression.js?v=60','./src/dynamics-insert.js?v=60','./src/sequencer.js?v=60','./src/sequencer-ui.js?v=60','./src/wait-practice.js?v=60','./src/voice-editor.js?v=60','./src/physical-voices.js?v=60','./src/scale-tuning.js?v=60','./src/audio-decks.js?v=60','./src/audio-take.js?v=60','./src/wake-lock.js?v=60','./src/project.js?v=60','./src/wav.js?v=60','./src/chord-loop.js?v=60','./src/chord-fingering.js?v=60','./src/pads.js?v=60','./src/drums.js?v=60','./src/style-creator.js?v=60','./src/audio-style.js?v=60','./src/arranger-transition.js?v=60','./src/style-notes.js?v=60','./src/midi-phrase.js?v=60','./src/midi-routing.js?v=60','./src/midi-clock.js?v=60','./src/registration-memory.js?v=60','./src/setlists.js?v=60','./src/vocal.js?v=60','./src/vocal-fx-dsp.js?v=60','./src/vocal-fx-worklet.js?v=60','./src/score.js?v=60','./src/score-ui.js?v=60','./src/staff-score.js?v=60','./src/staff-ui.js?v=60','./src/user-styles.js?v=60','./src/ots.js?v=60','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"82b2b8cb76fd413fc1a21263d3c2b64f71b75821886b432b4a632e8695303b16","./index.html":"82b2b8cb76fd413fc1a21263d3c2b64f71b75821886b432b4a632e8695303b16","./style.css?v=60":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=60":"f611c9a12298b226bbe4483f817599b94eb590fe75981f8d311166333c65c670","./src/keyboard-effects.js?v=60":"6b6ff78c433854f5a92db44c2bb2e78e6e5fe1c498de56e520d2b7212bc00215","./src/held-arpeggiator.js?v=60":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=60":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=60":"e8a9f014fb56c43d2a37ffa04d2fa47d720d755272aaa49c9d06d5521a63cbc6","./src/audio.js?v=60":"7d35ab4a133ecbe146cedeca0f9ba1873d0e39a90450c7af81e053425c2fe977","./src/grand-piano.js?v=60":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=60":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=60":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=60":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=60":"51a732bce570ba66a405734c229905c92ed3b14a7319a6caa56135a908abd5f5","./src/sample-instruments.js?v=60":"c985721654b300876fef7493513adf3fa152fd379a6e5c0c11256b12e179917e","./src/sample-fingerprint.js?v=60":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=60":"6e65e3b88def2d64679ea3ec3b89c0efc76be6830d5afbd9387b2c4d802d3a94","./src/performance-expression.js?v=60":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=60":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=60":"564bf6563d34486c80f8d696c1e8e60d3f9520f442bfe5979d8b1e79c06d26e9","./src/sequencer-ui.js?v=60":"f342a15726e10fcdbfd26d943a7d2cd56d965f50f4213ccb7013d1f93898b42e","./src/wait-practice.js?v=60":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=60":"fef53b297a30a9806642934fdaf7557ed825635eed13dc8cb0d8235b6ebe6de2","./src/physical-voices.js?v=60":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=60":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=60":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=60":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=60":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=60":"04e482b0fdd5263600bffec5f9447c157cb307a6d1f4378e7b42fbfc97b52450","./src/wav.js?v=60":"9a5f5313129f84b86badacc6fc3dc62c0e9e0bf5d99fc2eebaeed7829852ba59","./src/chord-loop.js?v=60":"76c92d80102bb6869278e2bdd12d9fa82970f2da7c5c641122a16748515ab8bf","./src/chord-fingering.js?v=60":"96d499b5c3df6389e3a1245d5717eb49cc94b25dcfc2684e42eb16105ed0e60b","./src/pads.js?v=60":"0fab299c37b272a383ba3b64bc0458329ce1b674924912c738ec0b1359baaf2f","./src/drums.js?v=60":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=60":"6067d1c62898f849551e49e8713da55d5dc4c1789befc1bee0fadca41d2bc597","./src/audio-style.js?v=60":"e2f8b8691c00c016b9eef2727b61a8123baf3ef9bca07ff753286f2878f56f89","./src/arranger-transition.js?v=60":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=60":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=60":"bbcba0333de35aef17384bcc2e62b7c5cec6e33e3c8129213a3c2624ea96dff6","./src/midi-routing.js?v=60":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=60":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=60":"e69fed662f3b6f6c482f9fb29be7a9aed7e47fb245207d6c08c9b12845784b63","./src/setlists.js?v=60":"780fba6be10a2f6bcb8c1f9a9965a614403d122d0951329d7121b0a5a1c59777","./src/vocal.js?v=60":"776b58fc646b5ed9c5dd49bc281ebe3e689f8d5d3ffa568cfa9f8202bebe0ef8","./src/vocal-fx-dsp.js?v=60":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=60":"845e1524adba184f2f259915e81d91b7601c33e27c9ca1d508247ea4a4d0ae8d","./src/score.js?v=60":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=60":"e762c4ac2a34182b14000022a100d7862d52addbf0394c88284b128d925125b7","./src/staff-score.js?v=60":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=60":"6d7093fa971bc2fff281529ed78dab8969fa41182354ea0ef0e1b7096a12b513","./src/user-styles.js?v=60":"6edce3254a8459951c4e76cedab550fd41dbb3291adbe17b4c2e70f064898a2d","./src/ots.js?v=60":"ade2dff7b7fb864ced7bc98952ce1d11dc3ae12f616ec7eda017c3a40c6c0712","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
