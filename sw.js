/* Offline-Speicher. WICHTIG: VERSION bei jeder Änderung an der App erhöhen, sonst bekommen Nutzer sie nicht. */
const VERSION='1.16.5';
const CACHE='futterrechner-'+VERSION;
const DATEIEN=["./", "index.html", "bls-daten.js", "bls-zusatz.js", "aminos.js", "selen.js", "hund3d.js", "hund3d-daten.js", "hund3d-andere.js", "rechenkern.js", "usda-daten.js", "app.js", "druck.js", "speichern.js", "pwa.js", "impressum.html", "datenschutz.html", "recht.css", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "pudel-logo-hell.svg", "pudel-logo-dunkel.svg", "IMG-20261226-WA0003.jpg", "IMG-20261226-WA0004.jpg"];
// Schriften sind Zugabe: Fehlen sie, läuft die App mit Systemschriften
const SCHRIFT=['cormorant-garamond.woff2','manrope.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'})));await Promise.all(SCHRIFT.map(u=>c.add(u).catch(()=>{})))})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('futterrechner-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='aktivieren')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=e.request.mode==='navigate'&&u.href.split(/[?#]/)[0]===self.registration.scope?await c.match('./'):await c.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    const a=await fetch(e.request);if(a.ok&&/\.woff2$/.test(u.pathname))c.put(e.request,a.clone());return a}));
});
