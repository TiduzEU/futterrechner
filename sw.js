/* Offline-Speicher. WICHTIG: VERSION bei jeder Änderung an der App erhöhen, sonst bekommen Nutzer sie nicht. */
const VERSION='2.0.5';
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
  'assets/data/bls.js',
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
  'assets/models/pudel.js',
  'assets/models/leni.js',
  'assets/models/cashel.js',
  'assets/models/gemaelde.js',
  'assets/icons/favicon-hell.jpg',
  'assets/icons/favicon-dunkel.jpg',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/app-192.png',
  'assets/icons/app-512.png',
  'assets/icons/app-512-maskable.png',
  'assets/images/logo-hell.svg',
  'assets/images/logo-dunkel.svg',
];
// Schriften sind Zugabe: Fehlen sie, läuft die App mit Systemschriften
const SCHRIFT=['assets/fonts/cormorant-garamond.woff2','assets/fonts/manrope.woff2'];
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
