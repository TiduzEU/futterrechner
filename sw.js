/* Offline-Speicher. WICHTIG: VERSION bei jeder Änderung an der App erhöhen, sonst bekommen Nutzer sie nicht. */
const VERSION='2.0.0';
const CACHE='futterrechner-'+VERSION;
const DATEIEN=[
  './',
  'index.html',
  'impressum.html',
  'datenschutz.html',
  'manifest.webmanifest',
  'assets/css/base.css',
  'assets/css/modern.css',
  'assets/css/classic.css',
  'assets/js/design.js',
  'assets/js/rechenkern.js',
  'bls-daten.js',
  'assets/data/bls-zusatz.js',
  'assets/data/aminosaeuren.js',
  'assets/data/selen.js',
  'assets/data/usda.js',
  'assets/js/lebensmittel.js',
  'assets/js/zustand.js',
  'assets/js/futtermittel.js',
  'assets/js/ausgabe.js',
  'assets/js/eingaben.js',
  'assets/js/tagesplan.js',
  'assets/js/navigation.js',
  'assets/js/hund.js',
  'assets/js/pdf.js',
  'assets/js/rationen.js',
  'assets/js/sicherung.js',
  'assets/js/start.js',
  'assets/js/pwa.js',
  'assets/js/hund3d.js',
  'hund3d-daten.js',
  'assets/models/gemaelde.js',
  'IMG-20261226-WA0003.jpg',
  'IMG-20261226-WA0004.jpg',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'assets/images/logo-hell.svg',
  'assets/images/logo-dunkel.svg',
];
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
