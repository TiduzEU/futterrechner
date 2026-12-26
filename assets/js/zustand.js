/* Zustand der App: Hunde, eigene Futtermittel, geänderte Werte. Speichert in localStorage, Tagesstände in IndexedDB */
/* ---- Zustand ---- */
// Feuchte steht sichtbar mit 10 % im Feld, statt still angenommen zu werden
const feed0=()=>({mode:'an',u:{},h2o:10}),wet=f=>{if(num(f.h2o)==null){f.h2o=10;(f.u??={}).h2o='%'}return f};
const dog0=()=>({name:'Neuer Hund',rasse:'andere',farbe:'gemalt',diary:{},plan:{m:[{n:'',z:[]}],w:[],note:''},birth:'',w:'',ideal:'',act:'a2',group:'e',status:'kast',breed:'0',norm:'fediaf',en:'orig',nrcf:'',pups:4,week:'1',feed:feed0(),rows:[],saves:[]});
const start=()=>({cur:0,own:[],mods:{},sets:[],dogs:[{...dog0(),name:'Beispielhund',rasse:'koenigspudel',farbe:'schwarz',birth:'2022-05-01',w:20,ideal:20,feed:{brand:'Beispielmarke',name:'Trockenfutter',mode:'an',u:{},prot:25,fat:14,fib:3,ash:7,h2o:10},rows:[['U010100',200],['V511100',60],['V531100',15],['K110132',220],['G620132',80],['Q180000',5],['Q220000',2],['caco3',2.5],['R114000',.5]].filter(r=>BASE.has(r[0])).map(([id,g])=>({id,g}))}]});
/* Datensätze: Der erste liegt unter dem alten Schlüssel, damit vorhandene Daten erhalten bleiben */
const PKEY='futterrechner-datensaetze',keyOf=id=>'futterrechner-v1'+(id==='1'?'':'-'+id);
let PR=(()=>{try{const p=JSON.parse(localStorage.getItem(PKEY));if(p&&Array.isArray(p.list)&&p.list.length&&p.list.some(x=>x.id===p.cur))return p}catch{}return{cur:'1',list:[{id:'1',name:'Mein Datensatz'}]}})();
const prof=()=>PR.list.find(x=>x.id===PR.cur),saveP=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PR))}catch{}};
let S,past=[],need,sum,aktiv='hund';
// Ältere Speicherstände hatten feste Einheiten je Feld
const OLDU=k=>k==='b12'||k==='bio'?'µg/kg':k==='a'||k==='d'?'IE/kg':AAK.includes(k)||MACRO.some(m=>m[0]===k)||MIN.some(m=>m[0]===k)||FA.some(m=>m[0]===k)?'%':'mg/kg';
const mig=f=>{if(f.u&&typeof f.u==='object')return f;const x={...f,u:{}};COMP.forEach(([k])=>{if(num(x[k])!=null)x.u[k]=OLDU(k)});if(x.mode==='kcal'||x.mode==='kj')x.enu=x.mode;return x};
// Kategorien: die Gruppen des BLS und alles, was bei gespeicherten Futtermitteln eingetragen ist
const OHNE='ohne Kategorie',abc=(a,b)=>a.localeCompare(b,'de',{sensitivity:'base',numeric:true}),tief=s=>String(s??'').trim().toLowerCase();
const kategorien=()=>[...new Set([...Object.values(GR),...(S?.own||[]).filter(o=>o.feed).map(o=>katOf(o.feed)),OHNE])].sort(abc);
const katOf=f=>String(f.cat??'').trim()||OHNE;
const katFix=v=>{const t=String(v??'').replace(/\s+/g,' ').trim().slice(0,60);if(!t||tief(t)===OHNE.toLowerCase())return'';return kategorien().find(k=>tief(k)===tief(t))||t};
const full1=f=>[f.brand,f.name].map(x=>String(x||'').trim()).filter(Boolean).join(' ')||'Eigenes Futter';
const valid=s=>s&&Array.isArray(s.dogs)&&s.dogs.length&&Array.isArray(s.own);
// Vorgabe je Rasse. s.rot: „Andere“ wurde einmalig vom früheren Schwarz auf die Farbe des Gemäldes umgestellt
const farbe0=r=>!r||r==='andere'?'gemalt':'schwarz';
const norm=s=>{s.mods??={};delete s.view;s.sets??=[];s.dogs=s.dogs.map(d=>{const x={...dog0(),farbe:farbe0(d.rasse),...d};if(!s.rot&&x.rasse==='andere'&&x.farbe==='schwarz')x.farbe='gemalt';x.rows=Array.isArray(x.rows)?x.rows:[];if(!x.diary||typeof x.diary!=='object'||Array.isArray(x.diary))x.diary={};x.plan=planFix(x.plan);if(!$('d-rasse').querySelector(`[value="${CSS.escape(String(x.rasse))}"]`))x.rasse='andere';if(![...$('d-farbe').options].some(o=>o.value===x.farbe))x.farbe=farbe0(x.rasse);x.saves=Array.isArray(x.saves)?x.saves:[];x.feed=wet(mig(x.feed||{mode:'an'}));return x});s.own.forEach(o=>{if(o.feed)o.g=katOf(o.feed);if(o.feed)for(const k of['bio','vc'])if(!(k in o))o[k]=0;if(!o.feed||o.feed.u)return;const dry=num(o.feed.h2o)==null;o.feed=mig(o.feed);if(dry)Object.assign(o,feedFood(o.feed,o.id));else MICRO.forEach(([k])=>o[k]??=mik(o.feed,k))});s.own.forEach(o=>o.feed&&wet(o.feed));s.rot=1;return s};
const dog=()=>S.dogs[S.cur]||S.dogs[S.cur=0],raw=id=>BASE.get(id)||S.own.find(f=>f.id===id);
function find(id){const b=raw(id),m=S.mods[id];if(!b||!m)return b;const o={...b,...m};if('a'in m&&!('ret'in m))o.ret=m.a==null?null:b.a>0?b.ret/b.a*m.a:m.a;return o}
let full=false;
const save=()=>{const t=JSON.stringify(S);try{localStorage.setItem(keyOf(PR.cur),t);full=false;$('auto').textContent=`Automatisch auf diesem Gerät gespeichert, zuletzt um ${stamp().slice(11)} Uhr.`}catch{$('auto').textContent='Dieser Browser speichert gerade nicht dauerhaft. Bitte exportiere eine CSV.';if(!full)say('Dieser Browser speichert gerade nicht. Exportiere deine Daten im Reiter „Mehr“ als CSV.');full=true}later()};
/* Tagesstände in IndexedDB: zweiter Speicherort auf demselben Gerät */
const DB=(()=>{let p;const open=()=>p??=new Promise((ok,no)=>{const q=indexedDB.open('futterrechner',1);q.onupgradeneeded=()=>q.result.createObjectStore('staende');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
  const run=(m,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction('staende',m),q=f(t.objectStore('staende'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)}));
  return{put:(k,v)=>run('readwrite',s=>s.put(v,k)),get:k=>run('readonly',s=>s.get(k)),del:k=>run('readwrite',s=>s.delete(k)),keys:()=>run('readonly',s=>s.getAllKeys())}})();
let timer=0,dirty=false;
const later=()=>{dirty=true;clearTimeout(timer);timer=setTimeout(keep,2500)};
async function keep(){if(!dirty||!S)return;dirty=false;clearTimeout(timer);const id=PR.cur,k=id+'|'+stamp().slice(0,10),v={t:stamp(),d:JSON.stringify(S)};try{await DB.put(k,v);const K=(await DB.keys()).filter(x=>x.startsWith(id+'|')).sort();for(const x of K.slice(0,-10))await DB.del(x);oldOut()}catch{}}
async function oldOut(){let K=[];try{K=(await DB.keys()).filter(x=>x.startsWith(PR.cur+'|')).sort().reverse()}catch{}const today=stamp().slice(0,10);$('old').innerHTML=K.filter(k=>!k.endsWith(today)).map(k=>{const d=k.split('|')[1];return`<div class="li" style="display:flex;justify-content:space-between;align-items:center;gap:12px"><span>${esc(d.split('-').reverse().join('.'))}</span><button class="alt" data-old="${esc(k)}">Wiederherstellen</button></div>`}).join('')||'<p class="sub">Ab morgen steht hier der erste frühere Stand.</p>'}
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});addEventListener('pagehide',()=>keep());
const mark=()=>{if(!$('msgundo').hidden)say('');past.push(JSON.stringify(S));if(past.length>25)past.shift();$('undo').disabled=false};
// Meldung oben unter den Reitern, bleibt beim Scrollen sichtbar. zurueck: Knopf „Rückgängig“ mit anbieten
const say=(t,zurueck=/„Rückgängig“/.test(t))=>{$('msg').textContent=t;$('msgbox').className=t?'wald an':'wald';$('msgundo').hidden=!zurueck||!past.length};
const fokus=e=>e?.focus({preventScroll:true});
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
