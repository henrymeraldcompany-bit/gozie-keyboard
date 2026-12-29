// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=69,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=69','./src/app.js?v=69','./src/keyboard-effects.js?v=69','./src/held-arpeggiator.js?v=69','./src/recording-events.js?v=69','./src/music.js?v=69','./src/audio.js?v=69','./src/grand-piano.js?v=69','./src/expressive-instruments.js?v=69','./src/sustained-voices.js?v=69','./src/output-guard.js?v=69','./src/keybed-input.js?v=69','./src/sample-instruments.js?v=69','./src/sample-fingerprint.js?v=69','./src/multisample.js?v=69','./src/performance-expression.js?v=69','./src/dynamics-insert.js?v=69','./src/sequencer.js?v=69','./src/sequencer-ui.js?v=69','./src/wait-practice.js?v=69','./src/voice-editor.js?v=69','./src/physical-voices.js?v=69','./src/scale-tuning.js?v=69','./src/audio-decks.js?v=69','./src/audio-take.js?v=69','./src/wake-lock.js?v=69','./src/project.js?v=69','./src/wav.js?v=69','./src/chord-loop.js?v=69','./src/chord-fingering.js?v=69','./src/pads.js?v=69','./src/drums.js?v=69','./src/style-creator.js?v=69','./src/audio-style.js?v=69','./src/arranger-transition.js?v=69','./src/style-notes.js?v=69','./src/midi-phrase.js?v=69','./src/midi-routing.js?v=69','./src/midi-clock.js?v=69','./src/registration-memory.js?v=69','./src/setlists.js?v=69','./src/vocal.js?v=69','./src/vocal-fx-dsp.js?v=69','./src/vocal-fx-worklet.js?v=69','./src/score.js?v=69','./src/score-ui.js?v=69','./src/staff-score.js?v=69','./src/staff-ui.js?v=69','./src/user-styles.js?v=69','./src/ots.js?v=69','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"cdf001971dc8568753e0c8c572afc05643dd6bffdd7c8c7da37d112d1a92ca13","./index.html":"cdf001971dc8568753e0c8c572afc05643dd6bffdd7c8c7da37d112d1a92ca13","./style.css?v=69":"dd99c1bc28412822780273428e66d9ca86c76917347c9bd6561338338c041440","./src/app.js?v=69":"4b3007acfe887d14b906f60f10d7119f87b4efdd8663a0c18267697fadcede2f","./src/keyboard-effects.js?v=69":"6dc7f17a4f79ddecbaa08ab858b8f216027a5c4082fadd79049edf9460c7c085","./src/held-arpeggiator.js?v=69":"be0120186dcc35cdd470df0a4d8f1c97d7df36b992462896fc99b6a3c0a6a8aa","./src/recording-events.js?v=69":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=69":"2d4289399ea0cfacc92840441f4bf6b2985ed22db35ede9a97da41c8c5809da3","./src/audio.js?v=69":"d934e0d5366e5e316aed5c48bfeaef84f35b95d2ac8a04cce156b0dca2d3f383","./src/grand-piano.js?v=69":"980a06da0167929f78d6802383cd3593686d94306aadccd8c8fb7c67b2ec68c3","./src/expressive-instruments.js?v=69":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=69":"07d26c73ab3e57f8aeac5efc5ff809648669808dcdccfc6227a9aa9680e24c0d","./src/output-guard.js?v=69":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=69":"9c29c0a34655259a5c749d47045aa5410a80986cbc002fe962e3010d759701de","./src/sample-instruments.js?v=69":"ba1dd3efa235626cb9692d30758a03427c92c7a81b8101342902b3313bd00277","./src/sample-fingerprint.js?v=69":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=69":"b4e9efb924ef747b9dddb6940bfdbffc120eee474a2856313c24ebe5994a0f00","./src/performance-expression.js?v=69":"cb46786200de20cd859cb03cf8d7950017221f45c06ac516c7cde3ddc137b80b","./src/dynamics-insert.js?v=69":"8a142c5da9cf0a1a5c0f30e46f85de6ab5ff09806532a6a2d7a22d403b028384","./src/sequencer.js?v=69":"e6ba2ba34db12cb473983873e2476c5d34e65e87d1686730f299c87a98596244","./src/sequencer-ui.js?v=69":"81fa08f01f7461e1ae81eace7d74dd738d2c8abbc4856924054e09cc96be5a7a","./src/wait-practice.js?v=69":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=69":"4fc975e2bd7031f5394e476faaf245c88c4a6c03a4e9d4187c747cb67cc8cb42","./src/physical-voices.js?v=69":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=69":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=69":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=69":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=69":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=69":"4b3b7d804937eb45136b62ece14f793262258128346b02c91caf7d35146d71ed","./src/wav.js?v=69":"4702fa2348b5b6237513ddc0b308ea7bd1a11ab66298eebbe0722cc263a8ea4e","./src/chord-loop.js?v=69":"d28d497d10a5f54e6ee115924e6256c69d8d85e97c5c6c1213e5e8d29688e38a","./src/chord-fingering.js?v=69":"36b61d8d2e47f06381785ca17f110a3e5c9fed65f56a9133952a61690d5da83d","./src/pads.js?v=69":"133f6f8a24d09a5933b92dec64397056e66aec04b5cd395e49d280e6108272c9","./src/drums.js?v=69":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=69":"6003f7cbd81bf5590d137028e61df058fc5418341faf0636d9aa9a8e1efb6b15","./src/audio-style.js?v=69":"cddaed58eff06ca68666c8ff5b78d3dc2e40dde3412db19a19e7b7b1fa885351","./src/arranger-transition.js?v=69":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=69":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=69":"abf03fa520513aee6d03bf70501ba61812ceefa0793221e6abc16fe2437599fd","./src/midi-routing.js?v=69":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=69":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=69":"d8f5f013fe776d02013dc60422e5a3ce3dbd791a07dde5612d9f7afddc03cc5a","./src/setlists.js?v=69":"437f98551edc61ad6203938ef98922f1e58466737ca155be5d7f5ebbb7312e49","./src/vocal.js?v=69":"86236fc1a9a8a7ac741ebd0a7b913d867e6150e1388e6bef34b70369dedcab9d","./src/vocal-fx-dsp.js?v=69":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=69":"86fa1281a509a745d1857c15f68a0b6c59149446361e10ed181ef7caa9cc8625","./src/score.js?v=69":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=69":"523f760b87d8af8a243236f26307b4148a755879856ed14a37d5af37aa66c4fb","./src/staff-score.js?v=69":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=69":"cd4078f4e485a09789038c017819cd44b99de33d06f90d6cb78b74c4792ea7d5","./src/user-styles.js?v=69":"963b6a114c35c008aa80f987c84413ac4e6f408d9e502bed2aabf0b0bd3b5136","./src/ots.js?v=69":"1b1ef990974fb01a7a7468ca3ede235ad86987e2b05fd9297dc2a2ec946f3133","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
