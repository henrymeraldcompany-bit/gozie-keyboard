const PREFIX='gozie-keyboard:'+self.registration.scope+':',CACHE=PREFIX+'v2',FILES=['./','./index.html','./style.css','./src/app.js','./src/music.js','./src/audio.js','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;e.respondWith(caches.open(CACHE).then(async c=>{if(e.request.mode==='navigate')return fetch(e.request).catch(()=>c.match('./index.html'));return await c.match(e.request)||fetch(e.request)}))});

self.addEventListener('message',e=>{if(e.data?.type!=='CHECK_OFFLINE'||!e.ports[0])return;e.waitUntil((async()=>{let ready=false;try{const c=await caches.open(CACHE),matches=await Promise.all(FILES.map(f=>c.match(f)));ready=matches.every(Boolean)}catch{}e.ports[0].postMessage({ready})})())});
