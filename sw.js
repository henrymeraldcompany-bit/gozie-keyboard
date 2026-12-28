// Versioned complete release: never combine a newer server response with an
// older running document. Install validates every exact deployed byte.
const VERSION=51,PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v'+VERSION,FILES=['./','./index.html','./style.css?v=51','./src/app.js?v=51','./src/keyboard-effects.js?v=51','./src/held-arpeggiator.js?v=51','./src/recording-events.js?v=51','./src/music.js?v=51','./src/audio.js?v=51','./src/grand-piano.js?v=51','./src/expressive-instruments.js?v=51','./src/sustained-voices.js?v=51','./src/output-guard.js?v=51','./src/keybed-input.js?v=51','./src/sample-instruments.js?v=51','./src/sample-fingerprint.js?v=51','./src/multisample.js?v=51','./src/performance-expression.js?v=51','./src/dynamics-insert.js?v=51','./src/sequencer.js?v=51','./src/sequencer-ui.js?v=51','./src/wait-practice.js?v=51','./src/voice-editor.js?v=51','./src/physical-voices.js?v=51','./src/scale-tuning.js?v=51','./src/audio-decks.js?v=51','./src/audio-take.js?v=51','./src/wake-lock.js?v=51','./src/project.js?v=51','./src/wav.js?v=51','./src/chord-loop.js?v=51','./src/chord-fingering.js?v=51','./src/pads.js?v=51','./src/drums.js?v=51','./src/style-creator.js?v=51','./src/audio-style.js?v=51','./src/arranger-transition.js?v=51','./src/style-notes.js?v=51','./src/midi-phrase.js?v=51','./src/midi-routing.js?v=51','./src/midi-clock.js?v=51','./src/registration-memory.js?v=51','./src/setlists.js?v=51','./src/vocal.js?v=51','./src/vocal-fx-dsp.js?v=51','./src/vocal-fx-worklet.js?v=51','./src/score.js?v=51','./src/score-ui.js?v=51','./src/staff-score.js?v=51','./src/staff-ui.js?v=51','./src/user-styles.js?v=51','./src/ots.js?v=51','./icon.svg','./manifest.webmanifest'];
const HASHES={"./":"5d993e2a2ed59358244247db3b769e94cd844eb0df1fc11fc762684381239bc9","./index.html":"5d993e2a2ed59358244247db3b769e94cd844eb0df1fc11fc762684381239bc9","./style.css?v=51":"33c594f76eef04b5d126d4c2367119ce043ddbd7843afe5e3c9fff618847f7ea","./src/app.js?v=51":"ee8558924abc3bdb667d9a8689748468a936f4d673ad531e8901b0c32538060c","./src/keyboard-effects.js?v=51":"7ab9e4fd4043c5449866a06193fb47c4f590f7fdc4f0a60e2e578a0f44a2a618","./src/held-arpeggiator.js?v=51":"72859585771e77de66c662693991480eea764f61bb95449e7ecb417e74a987be","./src/recording-events.js?v=51":"c699c94a4bbbb88a88954c0450a1d8d5b9a3b6998d7234b5151b5305fedc6284","./src/music.js?v=51":"35a147a6b491e3461ee295ad907b62cf842b4b46640aed82ebc1a20d306d7202","./src/audio.js?v=51":"31fc1ef077d63fb65641e43eb5d2ec2fc569431386bf851e7761705cd63fda49","./src/grand-piano.js?v=51":"0aca18bed59cde51fc14511244465c65b6e89d7fba696991c1d97a1531987289","./src/expressive-instruments.js?v=51":"4d7a3c16d94c780f62a9b9ee84339b5f5d3177299fbf0b08be99878cdcd5313f","./src/sustained-voices.js?v=51":"ca8f42eb009ac9a350a62b3615ba3114003dd7ed26c949087470b1be2dacae96","./src/output-guard.js?v=51":"cf2b1601b93effca52e7d2d62bd176b8352397b6065fedde648c22c2d3ec6d89","./src/keybed-input.js?v=51":"7f15664e946d48034bc03511fe97dc09b631a0509484d68cc5223f98d0818f50","./src/sample-instruments.js?v=51":"c51c3f776eae7e4b844c9eb15ffc2efc85a6ab6f1b20d4b8a6c9e28a6da2345c","./src/sample-fingerprint.js?v=51":"018449dbe5cf03ee17cdc208f39a953f4307dd64b5e99b5be683b83629403c59","./src/multisample.js?v=51":"c463679b15c8489177c7261e7bfc8314a6ffe083cedd6650c8abb4688942dc81","./src/performance-expression.js?v=51":"ce8e3b359b4ec73ce409f78902a260570468c68da50a1c283987551d0f2a9399","./src/dynamics-insert.js?v=51":"e36d1df831968bea0d5dfb7ec0c4c295073ad28e3b77d6768892623b400b2da3","./src/sequencer.js?v=51":"5db768677b89f0a5c3c210a333e5460c06642e99d27073daf4ca6311ec23fca4","./src/sequencer-ui.js?v=51":"ab283b3e86d2e9a6c6be42f19dbaa98b39900149eeaa5322c9eb980c1e78675c","./src/wait-practice.js?v=51":"536141b24dcec9a49e7e1f0420ebd31b761a1c506d0a71920a480b0dd9e1dac8","./src/voice-editor.js?v=51":"9a259ad090ca643479f88708319b998de3c90be8507812db5ef99902b50a50e7","./src/physical-voices.js?v=51":"de96802dd3e07679764eb5f70423376eae8b8061a1c6cdf5c3fac86bb42afb26","./src/scale-tuning.js?v=51":"32542cc92aad22804daadc151fcb08d1fa26f6e8b5fa0662e7a6182ef43e81c3","./src/audio-decks.js?v=51":"40068a7cfb8c6d6fb85f28a1d568e691ea0f51a3996026342b356e129be78805","./src/audio-take.js?v=51":"75f5078b55c65ea8894578097eb37557f6a679b13e930b81fb590d5d55c3baa0","./src/wake-lock.js?v=51":"db86da8c05ba4fe3b72dbcb0ccbdaf7fb1044bf95caa05d30f214d6a271fe90c","./src/project.js?v=51":"f929b776124d683ae1094d62017d898ab41124a591897d4027a43e05a64ffec8","./src/wav.js?v=51":"baa7252899f063aa91c829c5a0b621dfe4eaeba6080effa10b286d35ac6fc0e2","./src/chord-loop.js?v=51":"c49ae2beafaec71cd16ce776998c00cafcd50a389b3da20dcf1d763685824bef","./src/chord-fingering.js?v=51":"a1dd8b50636da87bbef3033761c225da134de9a2278948044c233d3f9f624b1a","./src/pads.js?v=51":"97c8049daeb464f56661e251e4285c0fda653a5470b6b60080440ead8f73ea46","./src/drums.js?v=51":"8e8bf5f117bc5a5df81fa3be9fad65134677acc9e8a50610b74b4c772c7bceae","./src/style-creator.js?v=51":"c757ba70090032a0de86bfba08c15cf94d85aae8d02c4363601b4923fa5ea700","./src/audio-style.js?v=51":"a2f5a6bf79cfc373455b6b992daf4ed0b7392d246ecc05d8b045b859f806b903","./src/arranger-transition.js?v=51":"0dad0c81e34815103d64d3597cf0df339890a85f5670e4a003014b4d219d2f03","./src/style-notes.js?v=51":"b5f5172db76398e23f98c4bc6a90965e5752c8e8d8546af8b2cb1fbc57d4024f","./src/midi-phrase.js?v=51":"a935e0583ec4f1eebce0a6da4fac8396c9d12a2d214c60f91e3e79e99c235b59","./src/midi-routing.js?v=51":"73152265f53c9ae52de5585fe2b02204cdc5f10e4f30b2299db59165928fe5a4","./src/midi-clock.js?v=51":"5a51fdbd868015acf6389fe55d61d350e459d4e4d101028e272cf354362bba04","./src/registration-memory.js?v=51":"fa1d29a3f26ab74c4a022a3c804faafa9520de8346a71ff744c95ec41b764e35","./src/setlists.js?v=51":"899c64b0833c3a56aebea440dd57ef6b8b664f3b880c6b0d9e85f410f003710e","./src/vocal.js?v=51":"6982271b1d8cf558bbf71ff2d09e244d1dcaa7b5a264a0b359c6db9f67af8e72","./src/vocal-fx-dsp.js?v=51":"856b793ea5c09c8693e7a6eac57fda7888cf25662aa169030bb1ee41cd881c3b","./src/vocal-fx-worklet.js?v=51":"2fa67573fd417a24d7dbbf23b29f0088b3867a61bcf146fbe014d757f68b3f74","./src/score.js?v=51":"326321de26c95de8b7fc716cdd16aefdf7812674f5f55514ce1bb1b398002477","./src/score-ui.js?v=51":"ecb1cf370e1f8dd089d84e539933b47176bf12db7689ccf55f08514eb37bab29","./src/staff-score.js?v=51":"72f6c0cf62b3ecf50282e9d2056a6cacf5980c938bdc4a92dd5b4cd8a85b3b28","./src/staff-ui.js?v=51":"1cce702dff7cabbca59e515b23f2f31fd6c03f8c66594efe395a26fa48c49a77","./src/user-styles.js?v=51":"8a7d5c575829301afbd9d29ce1716dde2e7f35b01854dc9a689e7944ed852cde","./src/ots.js?v=51":"35db659371527dea21abd6c024ddd6d53ec201a550806128c14198c4c0b902c0","./icon.svg":"67879f2afe0f0fc55f180e495432419c2c5856f3676d4d2ac871873f53042353","./manifest.webmanifest":"9da2148e8e72ca2585601431fce79ab581d71234cd6337ce063bce38efc5cb8e"}; // generated by npm run release:manifest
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
