// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=68,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=68','./src/app.js?v=68','./src/keyboard-effects.js?v=68','./src/held-arpeggiator.js?v=68','./src/recording-events.js?v=68','./src/music.js?v=68','./src/audio.js?v=68','./src/grand-piano.js?v=68','./src/expressive-instruments.js?v=68','./src/sustained-voices.js?v=68','./src/output-guard.js?v=68','./src/keybed-input.js?v=68','./src/sample-instruments.js?v=68','./src/sample-fingerprint.js?v=68','./src/multisample.js?v=68','./src/performance-expression.js?v=68','./src/dynamics-insert.js?v=68','./src/sequencer.js?v=68','./src/sequencer-ui.js?v=68','./src/wait-practice.js?v=68','./src/voice-editor.js?v=68','./src/physical-voices.js?v=68','./src/scale-tuning.js?v=68','./src/audio-decks.js?v=68','./src/audio-take.js?v=68','./src/wake-lock.js?v=68','./src/project.js?v=68','./src/wav.js?v=68','./src/chord-loop.js?v=68','./src/chord-fingering.js?v=68','./src/pads.js?v=68','./src/drums.js?v=68','./src/style-creator.js?v=68','./src/audio-style.js?v=68','./src/arranger-transition.js?v=68','./src/style-notes.js?v=68','./src/midi-phrase.js?v=68','./src/midi-routing.js?v=68','./src/midi-clock.js?v=68','./src/registration-memory.js?v=68','./src/setlists.js?v=68','./src/vocal.js?v=68','./src/vocal-fx-dsp.js?v=68','./src/vocal-fx-worklet.js?v=68','./src/score.js?v=68','./src/score-ui.js?v=68','./src/staff-score.js?v=68','./src/staff-ui.js?v=68','./src/user-styles.js?v=68','./src/ots.js?v=68','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"0d78c9adec82fdcc0407df4420bd5ea14f9429a9232e793baef30cc8559c1dd6","./index.html":"0d78c9adec82fdcc0407df4420bd5ea14f9429a9232e793baef30cc8559c1dd6","./style.css?v=68":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=68":"2c4297d271e95b0263797bbad0d3e89ab9399d00b0a9b657097932411ef3d96d","./src/keyboard-effects.js?v=68":"8305c180274a8410ff47852105c8d65eff426c5482706d6e042f0ba2ae45acf2","./src/held-arpeggiator.js?v=68":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=68":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=68":"710207f4520a2b27786e44a3bb56982926442d418bb819939cfa21d9475607c9","./src/audio.js?v=68":"be0b03caa2203d6b369eecbcbd59bec00d6c9f00f743f3db5ab9550c96be94c8","./src/grand-piano.js?v=68":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=68":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=68":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=68":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=68":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=68":"2ed07631ef1073f424cfc4329a04d46cd01818210cc8de897b1d3dd2eeed70b4","./src/sample-fingerprint.js?v=68":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=68":"facdab5f9839d688bd3834e10537a77cc673a80e70c480defc5798294c345aae","./src/performance-expression.js?v=68":"91b384045d5811c7e6eecd736078565338f805dfe5c0a69f2b9c1a7954202d93","./src/dynamics-insert.js?v=68":"8a142c5da9cf0a1a5c0f30e46f85de6ab5ff09806532a6a2d7a22d403b028384","./src/sequencer.js?v=68":"4542aacc07c73f8965c2ec67e5a076e7faedd922c0c9884fb9daded328cb2390","./src/sequencer-ui.js?v=68":"2c16ba2eae0c34861607089de872650d329c3c5b8fc4bc9836b815a28f87bf22","./src/wait-practice.js?v=68":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=68":"d9c6104d3bcd42b97bd9b2edad96730a56f3ce8e85637d7c0a47d9edab02001c","./src/physical-voices.js?v=68":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=68":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=68":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=68":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=68":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=68":"492c87ad7c5f67f38ec1e5897b4447e632e4880477e93f04075a7ed4e99b1eec","./src/wav.js?v=68":"9f536174abf0c3feee408e09fec845287917b357a78cbe385dd163123a7b6bef","./src/chord-loop.js?v=68":"33a9cbbe94ff5970484b34193a68a9cb1ff1f6e40cf6b7f39192db0a453dac25","./src/chord-fingering.js?v=68":"d57166edb04e3487708d298bf38f7fc96065defff4ce4792825fa266e7bdac89","./src/pads.js?v=68":"78e90d0903a4ccd4308523d91cc5fa7f66c33a15e54f75f760b4bf266098b990","./src/drums.js?v=68":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=68":"2b659c6ff503eac5e5a0db79f0a0e359b893cc7de0ace508ca416702530f7682","./src/audio-style.js?v=68":"744ca4cc6e60e949cace0deda40e1916ced9e0f8977b4478301177447a970b0a","./src/arranger-transition.js?v=68":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=68":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=68":"625005aade0599e041dc23b131c8148dbf1aaca4cac83093615ece7bcc74f6a3","./src/midi-routing.js?v=68":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=68":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=68":"950b4d26c3c3f988fcfe2d4b2b3c06ef82aaccbbcc7eadb373327f46b1704ca9","./src/setlists.js?v=68":"3b2588412338acaa530ca7562fb25e6226df7a1e58ffd12c9033e7bb818cd294","./src/vocal.js?v=68":"03e67ad1676cfcfb6aee1927abfd392ee177ed2c92e817b0c9d4c39db9b5fad4","./src/vocal-fx-dsp.js?v=68":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=68":"0a19e8d3a2ed3f22793c3699fe423c472c59ace4ca8b740488503408a9717ceb","./src/score.js?v=68":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=68":"b266385e7aba94c0e5a37d2c008e177b42332e8c5311df965fe2228f53fde415","./src/staff-score.js?v=68":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=68":"11e0e0653e4ad5c2999c116f8d31d5d26c44c26f51e168190c39fd6d93bd2353","./src/user-styles.js?v=68":"185162ca1a1db735bdb4d68fc3b312b5907ebf902216e49a15b6b40d83eec191","./src/ots.js?v=68":"e68d8eb86cf13d4ffc028199aba59abb67201a1ec18c60a033b592bde45a8a52","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
