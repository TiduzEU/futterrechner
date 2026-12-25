/* Offline-Speicher. WICHTIG: VERSION bei jeder Änderung an der App erhöhen, sonst bekommen Nutzer sie nicht. */
const VERSION='1.8.0';
const CACHE='futterrechner-'+VERSION;
const DATEIEN=["./", "index.html", "bls-daten.js", "bls-zusatz.js", "hund3d.js", "hund3d-daten.js", "hund3d-andere-1.js", "hund3d-andere-2.js", "rechenkern.js", "usda-daten.js", "app.js", "speichern.js", "pwa.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('futterrechner-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='aktivieren')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=e.request.mode==='navigate'&&u.href.split(/[?#]/)[0]===self.registration.scope?await c.match('./'):await c.match(e.request,{ignoreSearch:true});
    return hit||fetch(e.request)}));
});
