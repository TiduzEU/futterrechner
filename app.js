const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),NF=[0,1,2,3].map(d=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:d})),nf=(v,d=0)=>NF[d].format(v),sm=v=>nf(v,v<1?2:v<20?1:0);
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const uid=()=>'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),clone=o=>JSON.parse(JSON.stringify(o)),num=v=>v===''||v==null?null:+v;
/* ---- Lebensmittel ---- */
const GR={B:'Brot',C:'Getreide',D:'Gebäck',E:'Ei und Teigwaren',F:'Obst',G:'Gemüse',H:'Hülsenfrüchte, Nüsse, Samen',K:'Kartoffeln und Pilze',M:'Milchprodukte',N:'Getränke',P:'Alkoholisches',Q:'Fette und Öle',R:'Würzmittel und Zusätze',S:'Süßwaren',T:'Fisch',U:'Fleisch',V:'Wild, Geflügel, Innereien',W:'Wurst',X:'Gerichte, pflanzlich',Y:'Gerichte, tierisch'};
const UNFIT='BDNPSWXY',BF=BLS_FELDER.split('|');
// Beim Start nur Nummer und Name lesen. Die Nährwerte einer Zeile kommen erst dazu, wenn sie gebraucht werden.
const ZEILEN=BLS_DATEN.split('\n'),ZUS=BLS_ZUSATZ.split('\n');
const FOODS=ZEILEN.map((l,i)=>{const a=l.indexOf('|');return{id:l.slice(0,a),n:l.slice(a+1,l.indexOf('|',a+1)),g:GR[l[0]]||'',s:'BLS',_:i}}).concat(USDA.map(f=>({...f,s:f.id==='caco3'?'berechnet':'USDA'})));
const voll=o=>{if(o._>=0){const a=ZEILEN[o._].split('|'),z=ZUS[o._].split('|');BF.forEach((k,i)=>{if(a[i+2]!=='')o[k]=+a[i+2]});if(z[0]!=='')o.bio=+z[0];if(z[1]!=='')o.vc=+z[1];if(o.ret==null&&o.a!=null)o.ret=o.a;o._=-1}return o};
const BM=new Map(FOODS.map(f=>[f.id,f])),BASE={has:i=>BM.has(i),get:i=>{const f=BM.get(i);return f&&voll(f)}};
const TOX=/zwiebel|knoblauch|lauch|porree|schalotte|schoko|kakao|nougat|weintraube|traubensaft|traubendicksaft|rosine|sultanin|korinth|avocado|macadamia|xylit|kaffee|espresso/i;
// Auch der BLS-Ursprung in der Notiz zählt, falls das Futter umbenannt wurde
const bad=f=>{const n=f.n+' '+(f.feed?.note?.match(/vorbefüllt aus BLS 4\.0: (.*?) \(/)?.[1]||'');return TOX.test(n)||f.xyl>.1||f.alc>.5?'für Hunde giftig':/schwein/i.test(n)&&/\broh\b|tiefgefroren$/i.test(n)?'Schwein nicht roh füttern (Aujeszky-Virus)':'';};
let TIPS;const tipListe=()=>TIPS??=FOODS.filter(f=>f.s!=='BLS'||('CFGKMQTUV'.includes(f.id[0])&&/( roh|gekocht|gedünstet)$|^[^,]*$/.test(f.n)||f.id==='R114000')&&!/angereichert|Pulver|getrocknet|Loganbeere/.test(f.n)).map(voll).filter(f=>!bad(f));
/* ---- Felder ---- */
const MACRO=[['prot','Protein'],['fat','Fett'],['fib','Rohfaser'],['ash','Rohasche'],['h2o','Feuchte']];
const MIN=[['ca','Calcium'],['p','Phosphor'],['cl','Chlorid'],['k','Kalium'],['mg','Magnesium'],['na','Natrium']];
const FA=[['n3','Omega-3-Fettsäuren'],['ala','Linolensäure (ALA)'],['epa','EPA'],['dha','DHA'],['n6','Omega-6-Fettsäuren'],['la','Linolsäure (LA)']];
const SP=[['fe','Eisen'],['j','Jod'],['cu','Kupfer'],['mn','Mangan'],['se','Selen'],['zn','Zink']];
const VI=[['a','Vitamin A'],['b1','Vitamin B1'],['b2','Vitamin B2'],['b3','Niacin (B3)'],['b5','Pantothensäure (B5)'],['b6','Vitamin B6'],['bio','Biotin (B7)'],['b9','Folsäure (B9)'],['b12','Vitamin B12'],['vc','Vitamin C'],['d','Vitamin D'],['e','Vitamin E'],['cho','Cholin']],TR=[...SP,...VI];
const MICRO=[...MIN,...TR,...FA],COMP=[...MACRO,...MICRO];
/* Einheiten: Gramm je 100 g Futter. IE nur bei Vitamin A (0,3 µg Retinol), D (0,025 µg) und E (1 mg Tocopherylacetat) */
const UNIT={'%':1,'g/kg':.1,'mg/kg':1e-4,'µg/kg':1e-7},IE={a:3e-7,d:2.5e-8,e:1e-3},INT={mg:1e-3,'µg':1e-6,g:1};
const uG=(u,k)=>u==='IE/kg'?IE[k]/10:UNIT[u]||1,iG=k=>IE[k]||INT[(NUT.find(n=>n[0]===k)||[])[2]]||1;
const units=k=>[...Object.keys(UNIT),...(IE[k]?['IE/kg']:[])];
const amt=(f,k)=>+((num(f[k])||0)*uG(f.u?.[k]||'%',k)/iG(k)).toPrecision(8); // interne Einheit je 100 g
const mac=(f,k)=>k==='h2o'&&num(f[k])==null?10:amt(f,k);
const NV0=[['ret','Retinol, IE'],['xyl','Xylit, g'],['alc','Alkohol, g']];
const EDIT=[['kcal','Energie, kcal'],['prot','Protein, g'],['fat','Fett, g'],['nfe','Kohlenhydrate, g'],['fib','Ballaststoffe, g'],['ash','Rohasche, g'],['h2o','Wasser, g'],...[['arg','Arginin'],['his','Histidin'],['ile','Isoleucin'],['leu','Leucin'],['lys','Lysin'],['met','Methionin'],['cys','Cystein'],['phe','Phenylalanin'],['tyr','Tyrosin'],['thr','Threonin'],['trp','Tryptophan'],['val','Valin']].map(([k,l])=>[k,l+', g']),...NUT.slice(2,27).map(n=>[n[0],n[1]+', '+n[2]]),['n3','Omega-3 gesamt, g'],['ala','Linolensäure (ALA), g'],['epa','EPA, g'],['dha','DHA, g'],['n6','Omega-6 gesamt, g'],['la','Linolsäure (LA), g']],VK=[...EDIT.map(e=>e[0]),'ret','xyl','alc'];
[MACRO,MIN,SP,VI,FA].forEach((G,i)=>$('g'+i).innerHTML=G.map(([k,l])=>`<label>${l}<span><input id="f-${k}" type="number" min="0" step="any" inputmode="decimal"><select id="u-${k}" aria-label="Einheit ${l}">${units(k).map(u=>`<option>${u}</option>`).join('')}</select></span></label>`).join(''));
$('g5').innerHTML=[['price','Preis je Packung, €'],['pack','Inhalt je Packung, g']].map(([k,l])=>`<label>${l}<input id="f-${k}" type="number" min="0" step="any" inputmode="decimal"></label>`).join('');
const DF=['name','rasse','farbe','birth','w','ideal','act','group','status','breed','norm','en','nrcf','pups','week'],FF=['brand','name','en',...COMP.map(m=>m[0]),'price','pack','note','cat'];
/* ---- Zustand ---- */
// Feuchte steht sichtbar mit 10 % im Feld, statt still angenommen zu werden
const feed0=()=>({mode:'an',u:{},h2o:10}),wet=f=>{if(num(f.h2o)==null){f.h2o=10;(f.u??={}).h2o='%'}return f};
const dog0=()=>({name:'Neuer Hund',rasse:'andere',farbe:'gemalt',diary:{},plan:{m:[{n:'',z:[]}],w:[],note:''},birth:'',w:'',ideal:'',act:'a2',group:'e',status:'kast',breed:'0',norm:'fediaf',en:'orig',nrcf:'',pups:4,week:'1',feed:feed0(),rows:[],saves:[]});
const start=()=>({cur:0,own:[],mods:{},sets:[],dogs:[{...dog0(),name:'Beispielhund',rasse:'koenigspudel',farbe:'schwarz',birth:'2022-05-01',w:20,ideal:20,feed:{brand:'Beispielmarke',name:'Trockenfutter',mode:'an',u:{},prot:25,fat:14,fib:3,ash:7,h2o:10},rows:[['U010100',200],['V511100',60],['V531100',15],['K110132',220],['G620132',80],['Q180000',5],['Q220000',2],['caco3',2.5],['R114000',.5]].filter(r=>BASE.has(r[0])).map(([id,g])=>({id,g}))}]});
/* Datensätze: Der erste liegt unter dem alten Schlüssel, damit vorhandene Daten erhalten bleiben */
const PKEY='futterrechner-datensaetze',keyOf=id=>'futterrechner-v1'+(id==='1'?'':'-'+id);
let PR=(()=>{try{const p=JSON.parse(localStorage.getItem(PKEY));if(p&&Array.isArray(p.list)&&p.list.length&&p.list.some(x=>x.id===p.cur))return p}catch{}return{cur:'1',list:[{id:'1',name:'Mein Datensatz'}]}})();
const prof=()=>PR.list.find(x=>x.id===PR.cur),saveP=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PR))}catch{}};
let S,past=[],need,sum,aktiv='hund',dl=null;
// Ältere Speicherstände hatten feste Einheiten je Feld
const OLDU=k=>k==='b12'||k==='bio'?'µg/kg':k==='a'||k==='d'?'IE/kg':MACRO.some(m=>m[0]===k)||MIN.some(m=>m[0]===k)||FA.some(m=>m[0]===k)?'%':'mg/kg';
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
const norm=s=>{s.mods??={};s.view={cov:'balken',comp:'kreis',...s.view};if(!Array.isArray(s.view.zu))s.view.zu=[];s.sets??=[];s.dogs=s.dogs.map(d=>{const x={...dog0(),farbe:farbe0(d.rasse),...d};if(!s.rot&&x.rasse==='andere'&&x.farbe==='schwarz')x.farbe='gemalt';x.rows=Array.isArray(x.rows)?x.rows:[];if(!x.diary||typeof x.diary!=='object'||Array.isArray(x.diary))x.diary={};x.plan=planFix(x.plan);if(!$('d-rasse').querySelector(`[value="${CSS.escape(String(x.rasse))}"]`))x.rasse='andere';if(![...$('d-farbe').options].some(o=>o.value===x.farbe))x.farbe=farbe0(x.rasse);x.saves=Array.isArray(x.saves)?x.saves:[];x.feed=wet(mig(x.feed||{mode:'an'}));return x});s.own.forEach(o=>{if(o.feed)o.g=katOf(o.feed);if(o.feed)for(const k of['bio','vc'])if(!(k in o))o[k]=0;if(!o.feed||o.feed.u)return;const dry=num(o.feed.h2o)==null;o.feed=mig(o.feed);if(dry)Object.assign(o,feedFood(o.feed,o.id));else MICRO.forEach(([k])=>o[k]??=0)});s.own.forEach(o=>o.feed&&wet(o.feed));s.rot=1;return s};
const dog=()=>S.dogs[S.cur]||S.dogs[S.cur=0],raw=id=>BASE.get(id)||S.own.find(f=>f.id===id);
function find(id){const b=raw(id),m=S.mods[id];if(!b||!m)return b;const o={...b,...m};if('a'in m&&!('ret'in m))o.ret=m.a==null?null:b.a>0?b.ret/b.a*m.a:m.a;return o}
let full=false;
const save=()=>{const t=JSON.stringify(S);try{localStorage.setItem(keyOf(PR.cur),t);full=false;$('auto').textContent=`Automatisch auf diesem Gerät gespeichert, zuletzt um ${stamp().slice(11)} Uhr.`}catch{$('auto').textContent='Dieser Browser speichert gerade nicht dauerhaft. Bitte exportiere eine CSV.';if(!full)say('Dieser Browser speichert gerade nicht. Exportiere deine Daten im Reiter „Daten“ als CSV.');full=true}later()};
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
/* ---- Futtermittel ---- */
function calcFeed(f){const m=Object.fromEntries(MACRO.map(([k])=>[k,mac(f,k)])),e=feedEnergy(m);if(f.mode==='an'&&!(m.prot||m.fat||m.fib||m.ash))e.kcal=0;if(f.mode!=='an')e.kcal=(+f.en||0)/(f.mode==='kj'?KJ:1);return{m,e}}
function feedFood(f,id){const{m,e}=calcFeed(f),o={id:id||uid(),n:full1(f).slice(0,140),g:katOf(f),s:'eigene Angabe',kcal:e.kcal,nfe:Math.max(0,e.nfe),...m,feed:wet(clone(f))};for(const[k]of MICRO)o[k]=amt(f,k);o.ret=o.a;return o}
// Gleicher Inhalt? „25“ und 25 zählen als gleich, leere Felder auch. feedAlt: gespeicherter Satz mit gleicher Marke und gleichem Namen
const feedText=f=>{f=wet(clone(f));return JSON.stringify([katOf(f).toLowerCase(),f.mode||'an',...FF.filter(k=>k!=='cat'&&(k!=='en'||f.mode!=='an')).map(k=>{const t=String(f[k]??'').trim();return t!==''&&isFinite(t)?+t:t}),...COMP.map(([k])=>String(f[k]??'')===''?'':f.u?.[k]||'%')])};
const feedAlt=f=>S.own.find(o=>o.feed&&full1(o.feed)===full1(f));
function putOwn(f){f.cat=katFix(f.cat);const i=S.own.findIndex(o=>o.feed&&full1(o.feed)===full1(f)),o=feedFood(f,i<0?0:S.own[i].id);if(i<0)S.own.push(o);else{S.own[i]=o;delete S.mods[o.id]}return o}
const over=(f,e)=>e.nfe<(f.mode==='an'?0:-10);
function warnFeed(f){const w=[];
  if(calcFeed(f).e.nfe<-.05)w.push('Die Bestandteile ergeben etwas mehr als 100 %. Kohlenhydrate zählen deshalb als 0.');
  if(num(f.h2o)==null&&f.mode==='an')w.push('Feuchte fehlt, gerechnet wird mit 10 %.');
  if(f.mode==='an'&&calcFeed(f).e.kcal>0&&(num(f.ash)==null||num(f.fib)==null))w.push('Rohfaser oder Rohasche fehlt und zählt als 0. Kohlenhydrate und Energie fallen dadurch zu hoch aus.');
  const g=([k])=>amt(f,k)*iG(k),hi=[...TR.filter(x=>g(x)>(x[0]==='cho'?5:1)),...MIN.filter(x=>g(x)>45),...FA.filter(x=>g(x)>100)];
  if(hi.length)w.push(`Ungewöhnlich hoch: ${hi.map(x=>x[1]).join(', ')}. Stimmt die Einheit?`);
  if(mac(f,'fat')&&g(['n3'])+g(['n6'])>mac(f,'fat')+.01)w.push('Omega-3 und Omega-6 ergeben zusammen mehr als das Fett.');
  return w.join(' ')}
/* ---- Ausgabe ---- */
const classic=()=>document.documentElement.dataset.stil==='classic';
// Napf: Farben der Schichten und welche davon helle Schrift brauchen
const COLC=['#8f2f22','#d9774a','#f1d9a2','#e8892b','#6f8f3f','#fff3cf','#a65a3a','#c9a35c','#5b6fa8'],COL=['#b69a65','#8a5f45','#d9cfb4','#4f6b78','#a9b8a6','#6d5872','#c98f6e','#3f7462','#e6e9e0'];
function draw(){
  const cl=classic(),F=cl?COLC:COL,hell=cl?[0,4,6,8]:[1,3,5,7];
  const rows=dog().rows.filter(r=>+r.g>0&&find(r.id)).sort((a,b)=>b.g-a.g),pct=need?sum.t.kcal/need.kcal:0,H=Math.min(1.12,pct)*112;let y=186,o='';
  rows.forEach((r,i)=>{const h=H*r.g/sum.t.g,n=find(r.id).n;y-=h;o+=`<rect x="30" y="${y}" width="380" height="${h+1}" fill="${F[i%9]}"/>`;if(h>15)o+=`<text x="220" y="${y+h/2+5}" text-anchor="middle" font-size="14" font-weight="600" fill="${hell.includes(i%9)?'#fff':cl?'#2a1a10':'#16231e'}">${esc(n.length>32?n.slice(0,30)+'…':n)}, ${nf(r.g,1)} g</text>`});
  $('bowl').setAttribute('aria-label',sum.t.g?`Napf: ${nf(sum.t.g)} g decken ${nf(pct*100)} % der Energie`:'Der Napf ist leer');
  $('bowl').innerHTML=`<defs><clipPath id="c"><path d="M56 55H384L407 193H33Z"/></clipPath></defs>${cl?`<ellipse cx="220" cy="206" rx="200" ry="10" fill="#000" opacity=".18"/><path d="M50 48H390L424 206H16Z" fill="#b92f1c"/><path d="M390 48 424 206H330L346 48Z" fill="#93210f"/><g clip-path="url(#c)"><rect width="440" height="220" fill="#fffaf0"/>${o}</g><rect x="42" y="42" width="356" height="13" rx="6.5" fill="#dd4c35"/>`:`<g clip-path="url(#c)">${o}</g><g fill="none" stroke="var(--gold)" stroke-width="1.5" stroke-linejoin="round"><path d="M52 52H388L412 196H28Z"/><rect x="42" y="42" width="356" height="10" rx="5"/><path d="M20 206H420" opacity=".5"/></g>`}<text x="220" y="26" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">${sum.t.g?`${nf(sum.t.g)} g decken ${nf(pct*100)} % der Energie`:'Der Napf ist leer'}</text>`;
}
const L={ok:'gedeckt',near:'knapp',low:'zu wenig',over:'zu viel',part:'lückenhaft',none:'keine Daten',info:'kein Bedarfswert'},NN={fediaf:'FEDIAF 2024',nrc:'NRC 2006'};
function tips(k,gap){const seen=new Set;return[...tipListe().map(f=>S.mods[f.id]?find(f.id):f),...S.own].filter(f=>val(f,k)>0&&gap/val(f,k)<=3).sort((p,q)=>val(q,k)-val(p,k)).filter(f=>{const w=f.n.split(/[ ,/]/)[0];return!seen.has(w)&&seen.add(w)}).slice(0,5).map(f=>`${esc(f.n)} ${sm(gap/val(f,k)*100)} g`)}
// Rechnet einmal und zeichnet nur den offenen Reiter. Die anderen folgen, wenn man sie öffnet.
function out(){const d=dog();need=dogNeed(d);sum=sumRecipe(d.rows,find);ZEIG[aktiv](d)}
const ergebnis=()=>{if(!need)return null;const t=sum.t,nut={},{e}=calcFeed(dog().feed);for(const[k]of NUT){const r=rate(k,t,sum.miss,need);nut[k]=[r.v,need.need[k],r.st]}return{kcal:need.kcal,g:t.g,rk:t.kcal,cap:t.p?(t.ca||0)/t.p:0,feedg:e.kcal>0?need.kcal/e.kcal*100:0,nut}};
const leere=(...L)=>L.forEach(i=>$(i).textContent='');
const ZEIG={
hund(d){
  dog3(d);document.querySelectorAll('.lak').forEach(e=>e.hidden=d.status!=='lakt');draw();
  if(!need){$('kcal').textContent='–';$('kj').textContent='Bitte Geburtsdatum und beide Gewichte prüfen.';return leere('cmp','parts','dognote')}
  $('ideall').textContent=['early','late'].includes(need.stage)?'Erwartetes Endgewicht, kg':'Idealgewicht, kg';
  $('kcal').textContent=nf(need.kcal);
  const y=Math.floor(need.age/365.25);$('kj').textContent=`${nf(need.kcal*KJ)} kJ. Alter: ${y>=1?y+(y===1?' Jahr':' Jahre'):Math.floor(need.age/7)+' Wochen'}, Stoffwechselgewicht ${nf(need.sg,1)} kg.`;
  $('nrcl').hidden=d.en!=='nrc'||need.stage!=='adult';
  const o=dogNeed({...d,en:d.en==='nrc'?'orig':'nrc'}),p=(o.kcal/need.kcal-1)*100;$('cmp').textContent=Math.abs(p)<.5?'':`Zum Vergleich ${d.en==='nrc'?'mit Einzelfaktoren':'nach NRC 2006'}: ${nf(o.kcal)} kcal, ${p>0?'+':'−'}${nf(Math.abs(p))} %`;
  $('parts').innerHTML=need.parts.map(([t,v],i)=>`<li><span>${esc(t)}</span><b>${v==null?'':(i&&v>0?'+':'')+nf(v,1)}</b></li>`).join('');
  $('dognote').textContent=need.notes.join(' ')},
futtermittel(d){
  const f=d.feed,{m,e}=calcFeed(f),okf=e.kcal>0,wer=[f.brand,f.name].some(x=>String(x||'').trim()),g=okf&&need?need.kcal/e.kcal*100:0;let t='';
  $('f-enl').hidden=f.mode==='an';$('feedg').textContent=g?nf(g)+' g am Tag':'–';
  if(okf)t=`${nf(e.kcal)} kcal je 100 g. Kohlenhydrate ${nf(Math.max(0,e.nfe),1)} %. In der Trockensubstanz: Protein ${nf(m.prot/e.ts*100,1)} %, Fett ${nf(m.fat/e.ts*100,1)} %. `;
  if(g&&f.pack>0)t+=`Eine Packung reicht ${nf(f.pack/g,1)} Tage. `;
  if(g&&f.pack>0&&f.price>0)t+=`Kosten: ${(g/f.pack*f.price).toLocaleString('de-DE',{style:'currency',currency:'EUR'})} am Tag.`;
  if(!need)t+='Für die Tagesmenge fehlen Geburtsdatum oder Gewicht im Reiter „Hund“.';
  $('feedinfo').textContent=t;
  $('feednote').textContent=over(f,e)?'Die Bestandteile ergeben mehr als 100 %. Bitte die Angaben prüfen, so ist das Ergebnis unbrauchbar.':[okf?'':wer?'Die Energie beträgt 0 kcal. Für Mineralstoffe und ähnliche Zusätze passt das, bei anderem Futter fehlen Angaben. Speichern geht, eine Tagesmenge lässt sich nicht berechnen.':'Zum Speichern fehlen Marke oder Futtername.',okf||wer?warnFeed(f):''].filter(Boolean).join(' ');
  const alt=feedAlt(f),gleich=!!alt&&feedText(alt.feed)===feedText(f),B=$('feedsave');
  $('feedadd').disabled=!(okf||wer)||over(f,e);B.disabled=$('feedadd').disabled||gleich;B.classList.toggle('da',gleich);B.innerHTML=gleich?ic('ok')+'Gespeichert':alt?'Änderungen speichern':'Futtermittel speichern'},
ration(d){
  const w=d.rows.map(r=>find(r.id)).filter(Boolean).map(f=>bad(f)&&`${f.n}: ${bad(f)}.`).filter(Boolean),t=sum.t;$('warn').textContent=w.join(' ');$('warn').hidden=!w.length;
  d.rows.forEach((r,i)=>{const c=$('rk'+i),f=find(r.id);if(c&&f)c.textContent=nf(foodKcal(f)*(+r.g||0)/100)+' kcal'});
  $('scale').disabled=!need||!t.kcal;$('clear').disabled=!d.rows.length;
  if(!need){leere('comp','rtab','atab','fig','pql','pq','cov');$('kf').innerHTML='<p>Für die Auswertung fehlen Geburtsdatum oder Gewicht im Reiter „Hund“.</p>';return}
  $('kf').innerHTML=[[nf(t.g)+' g','am Tag, '+nf(t.g*7/1000,1)+' kg in der Woche'],[nf(t.kcal/need.kcal*100)+' %','der Energie, '+nf(t.kcal)+' kcal']].map(([a,b])=>`<div><b>${a}</b><span class="sub">${b}</span></div>`).join('');
  charts(d,sum)},
tagesplan(){planOut()},
daten(d){$('calch').textContent='Berechnungen für '+(d.name||'diesen Hund');druckOut()}};
// Tabelle mit Spalten- und Zeilenköpfen. Zeilen als Liste oder {k: Klasse, z: Liste}
const tafel=(n,K,Z)=>`<table aria-label="${n}"><thead><tr>${K.map(k=>`<th scope="col">${k}</th>`).join('')}</tr></thead><tbody>${Z.map(x=>{const[a,...b]=x.z||x;return`<tr${x.k?` class="${x.k}"`:''}><th scope="row">${a}</th>${b.map(v=>`<td>${v??''}</td>`).join('')}</tr>`}).join('')}</tbody></table>`;
/* ---- Diagramme ---- */
const SHORT={kcal:'Energie',prot:'Protein',fat:'Fett',ca:'Ca',p:'P',k:'K',na:'Na',cl:'Cl',mg:'Mg',cu:'Cu',j:'Jod',fe:'Fe',mn:'Mn',se:'Se',zn:'Zn',a:'A',d:'D',e:'E',b1:'B1',b2:'B2',b3:'B3',b5:'B5',b6:'B6',b9:'B9',b12:'B12',cho:'Cholin',bio:'Biotin',vc:'C',la:'LA',ala:'ALA',ed:'EPA+ DHA',arg:'Arg',his:'His',ile:'Ile',leu:'Leu',lys:'Lys',met:'Met',mc:'Met+ Cys',phe:'Phe',pt:'Phe+ Tyr',thr:'Thr',trp:'Trp',val:'Val'};
// Feste Farbe je Gruppe, unabhängig von der Reihenfolge
const CAT=['Fleisch','Innereien, Wild, Geflügel','Fisch','Ei und Milch','Gemüse und Obst','Kohlenhydrate','Öle und Zusätze','Eigene Futtermittel'];
const catOf=f=>{if(f.s==='BLS'){const l=f.id[0];return'UW'.includes(l)?0:l==='V'?1:l==='T'?2:'ME'.includes(l)?3:'GF'.includes(l)?4:'CKHBDXYS'.includes(l)?5:6}const i=['Fleisch','Innereien','Fisch','Ei und Milch','Gemüse und Obst','Kohlenhydrate','Öle und Zusätze'].indexOf(f.g);if(i>=0)return i;const l=Object.keys(GR).find(l=>GR[l]===f.g);return l?catOf({s:'BLS',id:l}):7};
const p0=v=>v>0&&v<1?'<1\u00a0%':nf(v)+'\u00a0%';
let picked=null,PQ=[];
function pie(D){const tot=D.reduce((a,x)=>a+x[1],0),C=2*Math.PI*40;let o=0;
  return`<div class="pie"><svg viewBox="0 0 100 100" aria-hidden="true">${D.map(([n,v,c])=>{const L=v/tot*C,gap=D.length>1?Math.min(1.6,L*.4):0,s=`<circle cx="50" cy="50" r="40" fill="none" stroke="var(--s${c})" stroke-width="13" stroke-dasharray="${L-gap} ${C-L+gap}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"><title>${esc(n)}: ${p0(v/tot*100)}</title></circle>`;o+=L;return s}).join('')}</svg><ul class="lg">${D.map(([n,v,c])=>`<li><i style="background:var(--s${c})"></i>${esc(n)}<b>${p0(v/tot*100)}</b></li>`).join('')}</ul></div>`}
function part(D,v){const tot=D.reduce((a,x)=>a+x[1],0),mx=Math.max(...D.map(x=>x[1]));if(!tot)return'<p class="sub">Keine Daten.</p>';if(v==='kreis')return pie(D);
  if(v==='balken')return`<div class="hb">${D.map(([n,x,c])=>`<div><span>${esc(n)}</span><u style="width:${x/mx*100}%;background:var(--s${c})"></u><b>${p0(x/tot*100)}</b></div>`).join('')}</div>`;
  return`<div class="scroll" tabindex="0" role="group" aria-label="Säulen"><div class="cols">${D.map(([n,x,c])=>`<div class="col" style="--c:var(--s${c});text-align:center"><span class="pl"><b>${p0(x/tot*100)}</b><i style="height:${x/mx*140}px"></i></span><span class="t" style="hyphens:auto;overflow-wrap:anywhere">${esc(n)}</span></div>`).join('')}</div></div>`}
let infoZu=()=>'';
function charts(d,s){
  const V=S.view,F=d.rows.map(r=>({f:find(r.id),g:+r.g||0})).filter(x=>x.f&&x.g>0),t=s.t,N=NN[d.norm]||NN.fediaf;
  for(const k of['cov','comp'])for(const sg of document.querySelectorAll(`[data-seg=${k}]`))sg.innerHTML=[['balken','Balken'],['saeulen','Säulen'],['kreis',k==='cov'?'Ringe':'Kreis']].map(([i,l])=>`<button data-v="${k}:${i}" aria-pressed="${V[k]===i}">${l}</button>`).join('');
  // Zusammensetzung
  const G=CAT.map((n,i)=>[n,F.filter(x=>catOf(x.f)===i).reduce((a,x)=>a+x.g,0),i+1]).filter(x=>x[1]>0),pos=D=>D.filter(x=>x[1]>0);
  $('comp').innerHTML=F.length?`<div class="cg">${[['Gewicht der Zutaten',G],['Makronährstoffe, ohne Wasser',pos([['Protein',t.prot,1],['Fett',t.fat,2],['Kohlenhydrate',t.nfe,3],['Faser',t.fib,4],['Asche',t.ash,5]])],['Woher die Energie kommt',pos([['Protein',4*(t.prot||0),1],['Fett',9*(t.fat||0),2],['Kohlenhydrate',4*(t.nfe||0),3]])]].map(([n,D])=>`<div><h4>${n}</h4>${part(D,V.comp)}</div>`).join('')}</div>`:'<p class="sub">Noch keine Zutaten.</p>';
  const mk=['prot','fat','nfe','fib','ash'],n1=v=>v==null?'–':nf(v,1);
  $('rtab').innerHTML=tafel('Zutaten der Ration',['Zutat','g/Tag','g/Woche','kcal','Protein','Fett','KH','Faser','Asche'],[...F.map(({f,g})=>[esc(f.n),nf(g,1),nf(g*7),nf(foodKcal(f)*g/100),...mk.map(k=>f[k]==null?'–':n1(f[k]*g/100))]),{k:'fett',z:['Summe',nf(t.g),nf(t.g*7),nf(t.kcal),...mk.map(k=>n1(t[k]||0))]},['Bedarf','','',nf(need.kcal),n1(need.need.prot),n1(need.need.fat),'','',''],['Abweichung','','',nf(t.kcal-need.kcal),n1((t.prot||0)-need.need.prot),n1((t.fat||0)-need.need.fat),'','','']]);
  // Nährstoffdeckung
  const ep=t.kcal/need.kcal*100,E={k:'kcal',n:'Energie',u:'kcal',v:t.kcal,need:need.kcal,pct:ep,st:ep>110?'over':ep>=95?'ok':ep>=80?'near':'low'};
  const I=NUT.map(([k,n,u])=>{return{k,n,u,need:need.need[k],...rate(k,t,s.miss,need)}});
  const txt=x=>x.st==='none'||x.st==='info'?L[x.st]:nf(x.pct)+' % '+L[x.st];
  const info=x=>{
    let o=x.need?`${sm(x.v)} von ${sm(x.need)} ${x.u} am Tag. `:`${sm(x.v)} ${x.u} am Tag. ${N} nennt für diese Lebensphase keinen Bedarf. `;
    if(x.part&&t.g)o+=`Keine Daten bei: ${s.miss[x.k].map(esc).join(', ')}. `;
    if(x.st==='over')o+=x.k==='kcal'?'Das ist mehr Energie, als der Hund braucht. ':`Die Obergrenze nach ${N} ist überschritten. `;
    const gap=x.need-x.v;if(x.k!=='kcal'&&gap>0&&x.st!=='ok'&&x.st!=='over'){const c=tips(x.k,gap);o+=c.length?'Die Lücke schließen rechnerisch: '+c.join(', ')+'. Danach alle anderen Werte prüfen.':'Keine der Zutaten schließt diese Lücke sinnvoll.'}
    const base=x.need||x.v,B=F.map(({f,g})=>[f.n,(x.k==='kcal'?foodKcal(f):val(f,x.k)||0)*g/100]).filter(b=>b[1]>0).sort((a,b)=>b[1]-a[1]),mx=B[0]?.[1];
    return`<p>${o}</p>${B.length?`<div class="ct"><p class="sub">Beitrag der Zutaten in % ${x.need?'des Bedarfs':'der Menge'}</p>${B.slice(0,8).map(([n,v])=>`<div><span>${esc(n)}</span><u style="width:${v/mx*100}%"></u><b>${p0(v/base*100)}</b></div>`).join('')}</div>`:''}`};
  infoZu=k=>info(k==='kcal'?E:I.find(x=>x.k===k));
  const open=new Set([...document.querySelectorAll('#cov details[open]')].map(e=>e.dataset.k));
  // Ohne Bedarfswert nur in der Tabelle, außer eine Obergrenze ist überschritten
  const zeigen=x=>x.need||x.st==='over',ohne=I.filter(x=>!zeigen(x)).map(x=>x.n);
  $('covhint').textContent=`Bedarfswerte: ${N}. `+(V.cov==='balken'?'Die Linie in der Mitte markiert 100\u00a0%.':V.cov==='saeulen'?'Die gestrichelte Linie markiert 100\u00a0%, Säulen enden bei 200\u00a0%.':'Ein voller Ring bedeutet 100 % oder mehr.')+' Tippe auf einen Nährstoff für Beiträge der Zutaten und Vorschläge.'+(ohne.length?` Ohne Bedarfswert und deshalb nur unter „Alle Werte als Tabelle“: ${ohne.join(', ')}.`:'');
  $('cov').innerHTML=GROUPS.map(([T,a,b],gi)=>{const X=[...(gi?[]:[E]),...I.slice(a,b).filter(zeigen)],sel=X.find(x=>x.k===picked),at=x=>`data-pick="${x.k}" aria-pressed="${x.k===picked}" aria-label="${x.n}: ${txt(x)}" title="${x.n}: ${txt(x)}"`;
    // Kurzfassung im Kopf, damit Auffälliges auch zugeklappt sichtbar bleibt
    const z=k=>X.filter(x=>x.st===k).length,kurz=['low','near','over','part','none'].filter(z).map(k=>z(k)+' '+L[k]).join(', ')||(z('ok')?L.ok:'');
    return`<details class="kat" data-g="${T}"${V.zu.includes(T)?'':' open'}><summary><h3>${T}</h3><small>${kurz}</small></summary>`+(V.cov==='balken'?X.map(x=>`<details class="n ${x.st}" data-k="${x.k}"${open.has(x.k)?' open':''}><summary><span class="s"><span>${x.n}</span><span class="bar"><i style="width:${Math.min(100,x.pct/2)}%"></i></span><em>${txt(x)}</em></span></summary><div>${open.has(x.k)?info(x):''}</div></details>`).join('')
    :V.cov==='saeulen'?`<div class="scroll" tabindex="0" role="group" aria-label="${T}"><div class="cols cov">${X.map(x=>`<button class="col ${x.st}" ${at(x)}><span class="pl"><b>${x.st==='none'||x.st==='info'?'–':nf(x.pct)}</b><i style="height:${Math.min(200,x.pct)*.75}px"></i></span><span class="t">${SHORT[x.k]}</span></button>`).join('')}</div></div>`
    :`<div class="rings">${X.map(x=>{const C=2*Math.PI*40,l=Math.min(100,x.pct)/100*C;return`<button class="ring ${x.st}" ${at(x)}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" stroke-width="7"/>${l>0?`<circle cx="50" cy="50" r="40" fill="none" stroke="var(--c)" stroke-width="7" stroke-dasharray="${l} ${C}" transform="rotate(-90 50 50)"/>`:''}<text x="50" y="57" text-anchor="middle" font-size="21" font-weight="600" fill="var(--ink)">${x.st==='none'||x.st==='info'?'–':nf(x.pct)}</text></svg>${x.n}<small>${L[x.st]}</small></button>`}).join('')}</div>`)
    +(V.cov!=='balken'&&sel?`<div class="sel ${sel.st}"><b>${sel.n}: ${txt(sel)}</b>${info(sel)}</div>`:'')+'</details>'}).join('');
  $('atab').innerHTML=tafel('Alle Nährstoffe',['Nährstoff','Ration','Bedarf','Deckung','Bewertung'],[E,...GROUPS.flatMap(([,a,b])=>I.slice(a,b))].map(x=>[x.n+', '+x.u,x.st==='none'?'–':sm(x.v),x.need?sm(x.need):'–',x.st==='none'||x.st==='info'?'–':nf(x.pct)+' %',L[x.st]]));
  // Kennzahlen
  $('fig').innerHTML=figures(s,need).map(x=>{const q=v=>Math.max(0,Math.min(100,(v-x.min)/(x.max-x.min)*100)),auf=x.b>=x.max,ok=x.v>=x.a&&(auf||x.v<=x.b),z=v=>nf(v,1),ziel=`${auf?'ab '+z(x.a):x.a<=x.min?'bis '+z(x.b):z(x.a)+' bis '+z(x.b)}${x.u.replace(':','zu')}`;
    return`<div><b><span class="v">${x.v==null?'keine Daten':nf(x.v,x.max<=8?2:1)+x.u}</span>${x.n}</b><div class="mt"><i style="left:${q(x.a)}%;right:${100-q(x.b)}%;border-radius:7px"></i>${x.v==null?'':`<u${ok?'':' class="aus"'} style="left:${q(x.v)}%"></u>`}</div><div class="ends"><span>${nf(x.min)}</span><span>${x.v==null?'':(ok?'im Zielbereich':x.v<x.a?'unter dem Ziel':'über dem Ziel')+(x.part?', Daten lückenhaft':'')}</span><span>${nf(x.max)}</span></div><p class="sub" style="margin:4px 0 0"><b>Zielbereich: ${ziel}.</b> ${x.h}</p></div>`}).join('');
  PQ=F.map(({f})=>({n:f.n,x:f.prot,y:easy(k=>val(f,k),need.need,f.prot)})).filter(p=>p.x>=.5&&p.y!=null);scatter();
}
// Kategorien der Nährstoffdeckung auf- und zuklappen, die Auswahl bleibt gespeichert
// Beiträge und Vorschläge zu einem Nährstoff erst berechnen, wenn er geöffnet wird
const fuelle=d=>{const b=d?.lastElementChild;if(b&&!b.firstChild)b.innerHTML=infoZu(d.dataset.k)};
$('cov').addEventListener('click',e=>fuelle(e.target.closest('.n>summary')?.parentElement));
document.addEventListener('toggle',e=>{const t=e.target;if(t.open&&t.matches?.('.n'))fuelle(t);if(!t.matches?.('.kat'))return;const g=t.dataset.g,zu=S.view.zu;if(zu.includes(g)!==t.open)return;S.view.zu=t.open?zu.filter(x=>x!==g):[...zu,g];save()},true);
function scatter(){
  const W=$('pq').clientWidth||320,H=300,l=44,b=42,xm=Math.max(10,Math.ceil(Math.max(0,...PQ.map(p=>p.x))/5)*5),ym=Math.max(30,Math.ceil(Math.max(0,...PQ.map(p=>p.y))/10)*10),X=v=>l+v/xm*(W-l-16),Y=v=>H-b-v/ym*(H-b-32);let o='';
  $('pq').setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(let i=0;i<=ym;i+=10)o+=`<line x1="${l}" x2="${W-16}" y1="${Y(i)}" y2="${Y(i)}" stroke="var(--line)"/><text x="${l-8}" y="${Y(i)+4}" text-anchor="end">${i}</text>`;
  for(let i=0;i<=xm;i+=xm>40?20:xm>20?10:5)o+=`<text x="${X(i)}" y="${H-b+18}" text-anchor="middle">${i}</text>`;
  o+=`<text x="${(W+l)/2}" y="${H-4}" text-anchor="middle">Protein in %</text><text x="4" y="12">EASy in %</text>`;
  o+=PQ.map((p,i)=>`<g><title>${esc(p.n)}</title><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="11"  stroke-width="2"/><text x="${X(p.x)}" y="${Y(p.y)+4.5}" text-anchor="middle" style="fill:#fff;font-weight:700">${i+1}</text></g>`).join('');
  $('pq').innerHTML=PQ.length?o:'';$('pql').innerHTML=PQ.map(p=>`<li>${esc(p.n)}: ${nf(p.x,1)} % Protein, EASy ${nf(p.y)}\u00a0%</li>`).join('')||'';
}
const pqRo=new ResizeObserver(()=>scatter());pqRo.observe($('pq'));
document.addEventListener('click',e=>{
  const v=e.target.closest('[data-v]'),p=e.target.closest('[data-pick]');
  if(v){const[a,b]=v.dataset.v.split(':');S.view[a]=b;out();save();v.isConnected||[...document.querySelectorAll(`[data-v="${a}:${b}"]`)].find(x=>x.offsetParent)?.focus()}
  if(p){picked=picked===p.dataset.pick?null:p.dataset.pick;const sc=[...document.querySelectorAll('#cov .scroll')].map(x=>x.scrollLeft);out();[...document.querySelectorAll('#cov .scroll')].forEach((x,i)=>x.scrollLeft=sc[i]);[...document.querySelectorAll(`[data-pick="${p.dataset.pick}"]`)].find(x=>x.offsetParent)?.focus({preventScroll:true})}
});
const src=f=>esc(f.g+(f.s?', '+f.s:''))+(S.mods[f.id]?' <span class="bad">geändert</span>':'');
function rowsOut(){
  $('rows').innerHTML=dog().rows.map((r,i)=>{const f=find(r.id);return f?`<div class="row"><span>${esc(f.n)}<small>${src(f)}</small></span><span class="g"><input id="r${i}" data-i="${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(r.g)}" aria-label="Gramm ${esc(f.n)}">g</span><span id="rk${i}"></span><button class="alt" data-e="${esc(f.id)}" aria-label="Werte von ${esc(f.n)} ändern">Werte</button><button class="alt x" data-x="${i}" aria-label="${esc(f.n)} entfernen">${ic('x')}</button></div>`:''}).join('')||'<p class="sub">Noch keine Zutaten.</p>';
}
const item=(o,i,kind,sub,more='')=>`<div class="li"><b>${esc(o.name)}</b><div class="sub">${sub}</div>${more}<div class="btns"><button data-do="${kind}load" data-i="${i}" aria-label="${esc(o.name)} laden">Laden</button><button class="alt" data-do="${kind}del" data-i="${i}" aria-label="${esc(o.name)} löschen">Löschen</button></div></div>`;
function listsOut(){
  $('calcs').innerHTML=dog().saves.map((o,i)=>{const r=o.res,low=r?Object.values(r.nut).filter(n=>n[2]==='low').length:0;
    return item(o,i,'calc',`${esc(o.date)}, ${NN[o.dog.norm]||NN.fediaf}. ${r?`Bedarf ${nf(r.kcal)} kcal, Ration ${nf(r.g)} g mit ${nf(r.rk/r.kcal*100)} % Energie, ${low} Nährstoffe zu wenig.`:'Ohne Ergebnis.'}${o.plan?' Mit Tagesplan.':''}`,r?`<details><summary>Ergebnis ansehen</summary>${tafel('Ergebnis '+esc(o.name),['Nährstoff','Ration','Bedarf','Deckung'],NUT.filter(([k])=>r.nut[k]).map(([k,n,u])=>{const x=r.nut[k];return[n+', '+u,x[2]==='none'?'–':sm(x[0]),sm(x[1]),x[2]==='none'||!x[1]?L[x[2]]||'–':nf(x[0]/x[1]*100)+' %']}))}</details>`:'')}).join('')||'<p class="sub">Noch nichts gespeichert.</p>';
  $('sets').innerHTML=S.sets.map((o,i)=>item(o,i,'set',`${esc(o.date)}. ${Object.keys(o.mods).length} geänderte Zutaten, ${o.own.length} eigene.`)).join('')||'<p class="sub">Noch nichts gespeichert.</p>';
  const ids=[...Object.keys(S.mods).filter(raw),...S.own.map(o=>o.id).filter(i=>!S.mods[i])].sort((a,b)=>abc(find(a).n,find(b).n));$('modn').textContent=ids.length;
  $('mods').innerHTML=ids.map(i=>{const f=find(i);return`<div class="li" style="display:flex;justify-content:space-between;gap:12px;align-items:center"><span>${esc(f.n)}<br><span class="sub">${src(f)}</span></span><button class="alt" data-e="${esc(i)}" aria-label="Werte von ${esc(f.n)} ändern">Werte</button></div>`}).join('')||'<p class="sub">Keine Änderungen.</p>';
  const ps=S.own.filter(o=>o.feed),jetzt=ps.find(o=>full1(o.feed)===full1(dog().feed));$('prod').disabled=!ps.length;$('prodtxt').textContent=jetzt?jetzt.n:ps.length?'auswählen':'noch keines';if(!$('prodmenu').hidden)menu();
}
function all(){
  const d=dog();$('dogsel').innerHTML=S.dogs.map((x,i)=>`<option value="${i}">${esc(x.name||'Ohne Namen')}</option>`).join('');$('dogsel').value=S.cur;
  DF.forEach(k=>$('d-'+k).value=d[k]??'');FF.forEach(k=>$('f-'+k).value=d.feed[k]??'');$('f-mode').value=d.feed.mode||'an';COMP.forEach(([k])=>$('u-'+k).value=d.feed.u[k]||'%');
  $('deldog').disabled=S.dogs.length<2;rowsOut();if(aktiv==='tagesplan')planRows();out();listsOut();$('undo').disabled=!past.length;save();
}
/* ---- Eingaben ---- */
DF.forEach(k=>$('d-'+k).addEventListener('input',e=>{dog()[k]=e.target.value;if(k==='rasse'&&e.target.value!=='andere'&&dog().farbe==='gemalt')$('d-farbe').value=dog().farbe='schwarz';if(k==='name')$('dogsel').options[S.cur].textContent=e.target.value||'Ohne Namen';out();save()}));
FF.forEach(k=>$('f-'+k).addEventListener('input',e=>{const f=dog().feed;f[k]=e.target.value;if(k==='en')f.enu=f.mode;out();save()}));
$('f-h2o').addEventListener('change',()=>{const f=dog().feed;if(num(f.h2o)!=null)return;wet(f);$('f-h2o').value=f.h2o;$('u-h2o').value='%';out();save()});
const conv=x=>+x.toPrecision(6);
$('f-mode').addEventListener('change',e=>{const f=dog().feed,to=e.target.value,v=num(f.en);f.mode=to;if(to!=='an'){if(v!=null&&f.enu&&f.enu!==to)f.en=conv(to==='kj'?v*KJ:v/KJ);f.enu=to;$('f-en').value=f.en??''}out();save()});
COMP.forEach(([k])=>$('u-'+k).addEventListener('change',e=>{const f=dog().feed,v=num(f[k]),o=f.u[k]||'%',to=e.target.value;if(v!=null)$('f-'+k).value=f[k]=conv(v*uG(o,k)/uG(to,k));f.u[k]=to;out();save()}));
$('rows').addEventListener('input',e=>{const i=e.target.dataset.i;if(i!=null){dog().rows[i].g=e.target.value;out();save()}});
$('rows').addEventListener('click',e=>{const i=e.target.dataset.x;if(i!=null){const n=find(dog().rows[i].id)?.n;mark();dog().rows.splice(i,1);all();say(n+' entfernt.',true);const B=$('rows').querySelectorAll('[data-x]');fokus(B[Math.min(i,B.length-1)]||$('newfood'))}});
document.addEventListener('click',e=>{const i=e.target.dataset?.e;if(i)edit(i)});
// Rückfrage vor dem Löschen
function frage(t,p,ja,fn){$('frage').innerHTML=`<h2 id="fraget">${esc(t)}</h2><p>${esc(p)}</p><div class="btns"><button data-ja>${ja}</button><button class="alt" data-nein>Abbrechen</button></div>`;
  $('frage').onclick=e=>{const d=e.target.dataset;if('ja'in d||'nein'in d)$('frage').close();if('ja'in d){mark();fn()}};$('frage').showModal();$('frage').querySelector('[data-nein]').focus()}
const act=(id,fn)=>$(id).addEventListener('click',()=>{mark();fn();all()});
$('dogsel').addEventListener('change',e=>{$('fmsg').textContent='';S.cur=+e.target.value;say('');all()});
act('newdog',()=>{S.dogs.push(dog0());S.cur=S.dogs.length-1});
$('deldog').addEventListener('click',()=>{const n=dog().name||'Ohne Namen';frage(`${n} löschen?`,'Hundedaten, Ration, Tagesplan und gespeicherte Berechnungen dieses Hundes werden gelöscht.','Hund löschen',()=>{S.dogs.splice(S.cur,1);S.cur=0;all();say(n+' gelöscht.',true);fokus($('dogsel'))})});
act('clear',()=>{dog().rows=[];say('Ration geleert.',true);fokus($('newfood'))});
act('scale',()=>{const k=sumRecipe(dog().rows,find).t.kcal;if(k&&need)dog().rows.forEach(r=>r.g=+(r.g*need.kcal/k).toFixed(1));say('Mengen angepasst.',true)});
$('undo').addEventListener('click',()=>{$('fmsg').textContent='';if(past.length){S=JSON.parse(past.pop());all();say('Rückgängig gemacht.')}});
$('msgundo').addEventListener('click',()=>{$('undo').click();fokus($('msgzu'))});$('msgzu').addEventListener('click',()=>say(''));
act('feedadd',()=>{const o=putOwn(dog().feed);if(!dog().rows.some(r=>r.id===o.id))dog().rows.push({id:o.id,g:100});$('addmsg').textContent=o.n+' steht in der Ration.'});
$('feedsave').addEventListener('click',()=>{mark();const t=`„${putOwn(dog().feed).n}“ gespeichert.`;$('fmsg').textContent='';all();say(t);$('msgbox').classList.add('gut');fokus($('feedadd'));setTimeout(()=>{if($('msg').textContent===t)say('')},6000)});
/* ---- Pfeiltasten: vom Suchfeld in die Trefferliste und zurück ---- */
function pfeile(I,B,enter){const i=$(I),b=$(B),L=()=>[...b.querySelectorAll('button')];
  i.addEventListener('keydown',e=>{if((e.key==='ArrowDown'||enter&&e.key==='Enter')&&!b.hidden&&L()[0]){e.preventDefault();L()[0].focus()}});
  b.addEventListener('keydown',e=>{const A=L(),n=A.indexOf(document.activeElement)+({ArrowDown:1,ArrowUp:-1}[e.key]||NaN);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();i.focus()}else if(!isNaN(n)){e.preventDefault();(n<0?i:A[Math.min(n,A.length-1)]).focus()}})}
/* ---- Kategorie: Vorschläge beim Tippen, neue Namen sind erlaubt ---- */
function vorschlag(I,B){const i=$(I),b=$(B);let alt=null;
  const zeig=alle=>{const t=i.value.trim(),q=alle?'':tief(t),A=kategorien(),L=A.filter(k=>tief(k).includes(q)),neu=t&&!A.some(k=>tief(k)===tief(t));
    b.innerHTML=(neu?`<button type="button" role="option" aria-selected="false" data-kat="${esc(t)}">„${esc(t)}“ als neue Kategorie</button>`:'')+L.map(k=>`<button type="button" role="option" aria-selected="false" data-kat="${esc(k)}">${esc(k)}</button>`).join('');b.hidden=!b.innerHTML;i.setAttribute('aria-expanded',!b.hidden)},weg=()=>{b.hidden=true;i.setAttribute('aria-expanded','false')};
  i.addEventListener('focus',()=>zeig(true));i.addEventListener('input',e=>{if(e.isTrusted!==false||!alt)zeig(false)});
  i.addEventListener('keydown',e=>{if(e.key==='Escape'&&!b.hidden){e.preventDefault();e.stopPropagation();weg()}});pfeile(I,B);
  b.addEventListener('mousedown',e=>e.preventDefault()); // Feld behält den Fokus, die Liste bleibt antippbar
  b.addEventListener('click',e=>{const k=e.target.closest('[data-kat]')?.dataset.kat;if(k==null)return;alt=true;i.value=k===OHNE?'':k;i.dispatchEvent(new Event('input',{bubbles:true}));alt=null;weg()});
  i.parentElement.parentElement.addEventListener('focusout',e=>{if(e.relatedTarget!==i&&!b.contains(e.relatedTarget))weg()})}
vorschlag('f-cat','kathits');
/* Ein Menü für alles: erst Kategorie, dann Marke, dann Futtermittel */
const OM='ohne Marke',markeOf=o=>String(o.feed.brand||'').trim()||OM;
let weg=[];
function menu(fokus){
  const P=S.own.filter(o=>o.feed),[k,m]=weg,zahl=(L,f)=>[...L.reduce((a,o)=>a.set(f(o),(a.get(f(o))||0)+1),new Map)].sort((a,b)=>abc(a[0],b[0]));
  const zur=t=>`<button type="button" class="zur" data-zur>${ic('links')}${esc(t)}</button>`,zeile=([n,c])=>`<button type="button" data-weiter="${esc(n)}">${esc(n)}<span>${c}${ic('rechts')}</span></button>`;
  let h;if(k==null)h='<p class="sub">Kategorie wählen</p>'+zahl(P,o=>katOf(o.feed)).map(zeile).join('');
  else if(m==null)h=zur('Alle Kategorien')+`<p class="sub">${esc(k)}: Marke wählen</p>`+zahl(P.filter(o=>katOf(o.feed)===k),markeOf).map(zeile).join('');
  else h=zur(k)+`<p class="sub">${esc(m)}: Futtermittel wählen</p>`+P.filter(o=>katOf(o.feed)===k&&markeOf(o)===m).sort((a,b)=>abc(a.feed.name||a.n,b.feed.name||b.n)).map(o=>`<button type="button" data-prod="${esc(o.id)}">${esc(o.feed.name||o.n)}</button>`).join('');
  $('prodmenu').innerHTML=h;$('prodmenu').scrollTop=0;if(fokus)$('prodmenu').querySelector('button:not(.zur)')?.focus({preventScroll:true})}
const menuZu=f=>{$('prodmenu').hidden=true;$('prod').setAttribute('aria-expanded','false');if(f)$('prod').focus()};
$('prod').addEventListener('click',()=>{if(!$('prodmenu').hidden)return menuZu();weg=[];$('prodmenu').hidden=false;$('prod').setAttribute('aria-expanded','true');menu(true)});
$('prodbox').addEventListener('keydown',e=>{const B=[...$('prodmenu').querySelectorAll('button')],i=B.indexOf(document.activeElement);if($('prodmenu').hidden)return;
  if(e.key==='Escape'){e.preventDefault();menuZu(true)}else if(e.key==='ArrowLeft'&&weg.length){e.preventDefault();weg.pop();menu(true)}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:B.length-1)+(i<0&&e.key==='ArrowUp'?1:0))%B.length]?.focus()}});
document.addEventListener('pointerdown',e=>{if(!$('prodmenu').hidden&&!$('prodbox').contains(e.target))menuZu()});
$('prodmenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if('zur'in b.dataset){weg.pop();return menu(true)}if(b.dataset.weiter!=null){weg.push(b.dataset.weiter);return menu(true)}
  const o=S.own.find(x=>x.id===b.dataset.prod);if(!o)return;mark();$('fmsg').textContent='';dog().feed=mig(clone(o.feed));menuZu(true);all()});
/* ---- Suche ---- */
const low=s=>s.toLowerCase().replace(/ß/g,'ss'),TIER={rinder:'rind',rinds:'rind',hühner:'hähnchen',hähnchen:'hähnchen',puten:'pute',kalbs:'kalb',schweine:'schwein',lamm:'lamm',pferde:'pferd',hirsch:'hirsch',enten:'ente',gänse:'gans',kaninchen:'kaninchen',ziegen:'ziege'};
function searchIn(I,H,A,blsOnly){
  const q=low($(I).value.trim());if(q.length<2){$(H).innerHTML=$('hitn').textContent='';return}
  const m=q.match(/^(rinder|rinds|hühner|hähnchen|puten|kalbs|schweine|lamm|pferde|hirsch|enten|gänse|kaninchen|ziegen)([a-zäöü]{3,}.*)/),alt=m&&TIER[m[1]]+' '+m[2],T=[q,alt].filter(Boolean).map(x=>x.split(/[\s,]+/).filter(Boolean)),aw=$(A).checked;
  // Treffer im Namen zuerst, danach alphabetisch alles, was nur über die Kategorie passt
  const r=[],K=[];let zu=0;for(const f of blsOnly?FOODS:[...S.own,...FOODS]){if(blsOnly&&f.s!=='BLS')continue;const n=f._==null?low(f.n):f.l??=low(f.n),im=T.some(t=>t.every(w=>n.includes(w))),ng=n+' '+low(f.g);if(!im&&!T.some(t=>t.every(w=>ng.includes(w))))continue;if(!aw&&f.s==='BLS'&&UNFIT.includes(f.id[0])){zu++;continue}
    if(im)r.push([(T.some(t=>n.startsWith(t[0]))?0:40)+(/ roh$/.test(n)?0:/gekocht$/.test(n)?4:12)+n.length/4-(f.s==='eigene Angabe'?50:0),f]);else K.push([0,f])}
  r.sort((a,b)=>a[0]-b[0]);K.sort((a,b)=>abc(a[1].n,b[1].n));const N=r.slice(0,40),M=K.slice(0,120),mehr=r.length-N.length+K.length-M.length,but=([,f])=>(voll(f),`<button data-a="${esc(f.id)}">${esc(f.n)}<br><small>${src(f)}, ${nf(foodKcal(find(f.id)))} kcal je 100 g</small>${bad(f)?`<br><small class="bad">${bad(f)}</small>`:''}</button>`),p=t=>`<p class="sub" style="padding:10px;margin:0">${t}</p>`;
  $(H).innerHTML=N.map(but).join('')+(M.length?p(`<b>Aus passenden Kategorien (${K.length})</b>`)+M.map(but).join(''):'')+(mehr>0?p(mehr+' weitere. Suche genauer eingrenzen.'):'')+(N.length+M.length?'':p(blsOnly?'Kein passender BLS-Eintrag.':'Nichts gefunden. Lege die Zutat selbst an oder erfasse sie im Reiter „Futtermittel“.'))+(zu?p(`${nf(zu)} Treffer sind ausgeblendet. Setze das Häkchen oben, um sie zu sehen.`):'');$('hitn').textContent=`${r.length+K.length} Treffer`;
}
const search=()=>{searchIn('q','hits','allg');searchIn('fq','fhits','fallg',true)};
for(const[i,h,a,b]of[['q','hits','allg'],['fq','fhits','fallg',true]]){pfeile(i,h,true);$(i).addEventListener('input',()=>searchIn(i,h,a,b));$(a).addEventListener('change',()=>searchIn(i,h,a,b))}
/* Futtermittel aus einem BLS-Eintrag vorbefüllen. Marke, Name, Preis und Notiz bleiben nur, wenn das Formular noch keine Werte hat */
const blank=f=>num(f.en)==null&&COMP.every(([k])=>k==='h2o'||num(f[k])==null);
function feedFrom(b,old){
  const f={mode:'kcal',enu:'kcal',en:conv(+foodKcal(b).toFixed(1)),u:{}},gap=[];
  if(blank(old))for(const k of['brand','name','price','pack','note','cat'])if(old[k])f[k]=old[k];
  if(!f.name)f.name=b.n.slice(0,80);if(!f.cat)f.cat=b.g;
  f.note=[f.note,`Werte vorbefüllt aus BLS 4.0: ${b.n} (${b.id})${S.mods[b.id]?', mit eigenen Änderungen':''}`].filter(Boolean).join('\n').slice(0,4000);
  for(const[k,l]of COMP){const u=OLDU(k),v=b[k];if(u!=='%')f.u[k]=u;if(v==null)gap.push(l);else f[k]=conv(v*iG(k)/uG(u,k))}wet(f);
  return{f,gap}}
$('fhits').addEventListener('click',e=>{const id=e.target.closest('[data-a]')?.dataset.a,b=id&&find(id);if(!b)return;mark();const{f,gap}=feedFrom(b,dog().feed);dog().feed=f;$('fq').value='';$('fhits').innerHTML='';all();
  $('fmsg').textContent=`Felder aus „${b.n}“ übernommen. Du kannst alles anpassen und dann speichern.${bad(b)?` Achtung: ${bad(b)}.`:''}${gap.length?` Ohne Daten im BLS: ${gap.join(', ')}. Leere Felder zählen als 0${gap.includes('Feuchte')?', Feuchte steht auf 10 %':''}.`:''} „Rückgängig“ holt die vorherigen Angaben zurück.`;fokus($('fmsg'))});
$('feednew').addEventListener('click',()=>{mark();dog().feed=feed0();all();$('fmsg').textContent='Leeres Formular. „Rückgängig“ holt die vorherigen Angaben zurück.';$('f-brand').focus()});
$('hits').addEventListener('click',e=>{const id=e.target.closest('[data-a]')?.dataset.a,f=id&&find(id);if(!f)return;const R=dog().rows;
  if(R.some(r=>r.id===id)){$('addmsg').textContent=f.n+' ist schon in der Ration.';return}
  mark();R.push({id,g:/^[QR]/.test(id)&&f.s==='BLS'||['Öle und Zusätze',GR.Q].includes(f.g)?1:50});$('q').value='';$('hits').innerHTML='';$('addmsg').textContent=f.n+' hinzugefügt.';all();$('hitn').textContent='';const i=$('r'+(R.length-1));i?.focus();i?.select()});
/* ---- Zutatenwerte ändern ---- */
let edId;
const HEAD={kcal:'Energie und Makronährstoffe',arg:'Aminosäuren',ca:'Mineralstoffe',fe:'Spurenelemente',a:'Vitamine',n3:'Fettsäuren'};
function edit(id){
  const b=raw(id);if(!b)return;edId=id;mark();const own=!BASE.has(id),f=find(id),m=S.mods[id]||{};
  $('ed').innerHTML=`<h2 id="edt">${esc(f.n)}</h2><p class="sub">Werte je 100 g. ${own?'Eigene Zutat.':'Quelle: '+esc(b.s)+'. Das Original bleibt erhalten.'} Leer heißt „keine Daten“. Leere Energie wird aus Protein, Fett und Kohlenhydraten berechnet.</p><div class="top"><button data-ed="ok">Fertig</button>${own?'<button class="alt" data-ed="del">Zutat löschen</button>':'<button class="alt" data-ed="reset">Originalwerte</button>'}</div>${own?`<label style="margin-bottom:14px">Name<input id="e-n" maxlength="80" value="${esc(f.n)}"></label>${b.feed?`<div style="margin-bottom:14px"><label>Kategorie<input id="e-cat" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ekat" maxlength="60" autocomplete="off" value="${esc(b.feed.cat||'')}" placeholder="${OHNE}"></label><div id="ekat" class="hits kat" role="listbox" aria-label="Kategorien" hidden></div></div>`:''}`:''}<div class="f">${EDIT.map(([k,l])=>`${HEAD[k]?`<h3 style="grid-column:1/-1;margin:14px 0 0">${HEAD[k]}</h3>`:''}<label class="${k in m?'chg':''}">${l}<input id="e-${k}" type="number" min="0" step="any" inputmode="decimal" value="${f[k]??''}"><span class="sub" id="o-${k}" style="font-weight:400">${own?'':'Original: '+(b[k]==null?(k==='kcal'?nf(foodKcal(b))+' berechnet':'keine Daten'):nf(b[k],3))}</span></label>`).join('')}</div>${b.feed?.note?`<h3>Inhaltsstoffe</h3><p style="white-space:pre-wrap">${esc(b.feed.note)}</p>`:''}`;
  if(own&&b.feed)vorschlag('e-cat','ekat');
  if(!$('ed').open)$('ed').showModal();
}
$('ed').addEventListener('input',e=>{const k=e.target.id.slice(2),b=raw(edId),own=!BASE.has(edId);if(!b)return;
  if(k==='cat'){if(b.feed){b.feed.cat=e.target.value;b.g=katOf(b.feed)}return}
  if(k==='n'){b.n=e.target.value||'Eigene Zutat';if(b.feed){const B=b.feed.brand||'';b.feed.name=B&&b.n.startsWith(B+' ')?b.n.slice(B.length+1):(b.feed.brand='',b.n)}$('edt').textContent=b.n;return}
  let v=num(e.target.value);if(v!=null&&!(v>=0))return;
  if(own){b[k]=v;if(k==='a')b.ret=v;const f=b.feed;if(f){if(k==='kcal'&&v!=null){f.mode=f.enu='kcal';f.en=v}else if(COMP.some(c=>c[0]===k))f[k]=v==null?'':conv(v*iG(k)/uG(f.u[k]||'%',k));if(MACRO.some(c=>c[0]===k)){const x=calcFeed(f).e;b.nfe=Math.max(0,x.nfe);$('e-nfe').value=conv(b.nfe);if(f.mode==='an'){b.kcal=x.kcal;$('e-kcal').value=conv(x.kcal)}}}return}
  const m=S.mods[edId]??={};if(v===(b[k]??null))delete m[k];else m[k]=v;
  e.target.closest('label').className=k in m?'chg':'';if(!Object.keys(m).length)delete S.mods[edId]});
$('ed').addEventListener('click',e=>{const a=e.target.dataset.ed;if(!a)return;
  if(a==='reset'){delete S.mods[edId];edit(edId);past.pop();return}
  if(a==='del'){S.own=S.own.filter(o=>o.id!==edId);delete S.mods[edId];S.dogs.forEach(d=>{d.rows=d.rows.filter(r=>r.id!==edId);for(const m of d.plan.m)m.z=m.z.filter(z=>z.id!==edId);d.plan.w=d.plan.w.filter(z=>z.id!==edId);planPutz(d.plan)})}
  $('ed').close()});
$('ed').addEventListener('close',()=>{const b=raw(edId);if(b?.feed){const t=b.feed.cat;b.feed.cat='';b.feed.cat=katFix(t);b.g=katOf(b.feed)}all();search();fokus([...document.querySelectorAll('[data-e]')].find(x=>x.dataset.e===edId&&x.offsetParent))});
// Neue Kategorie mit vorhandener Schreibweise abgleichen
$('f-cat').addEventListener('change',()=>{const f=dog().feed,k=katFix(f.cat);if(k!==f.cat){f.cat=k;$('f-cat').value=k;save()}});
$('newfood').addEventListener('click',()=>{const o={id:uid(),n:$('q').value.trim()||'Eigene Zutat',g:'Eigene Zutat',s:'eigene Angabe',prot:0,fat:0,nfe:0,fib:0};mark();S.own.push(o);dog().rows.push({id:o.id,g:50});$('q').value='';$('hits').innerHTML='';edit(o.id)});
/* ---- Tagesplan ---- */
// d.plan = {m: Mahlzeiten [{n: eigener Name, z: [{id,g,n}]}], w: Wochenangabe [{id,g,n}] mit g je Woche, note}
const MEAL=['','Morgens','Mittags','Abends','Zwischendurch']; // nur noch für Tagebuch-Einträge aus früheren Versionen
const dayOf=(d,k)=>d.diary[k]&&Array.isArray(d.diary[k].e)?d.diary[k]:{e:[],note:''};
const mName=(r,i)=>String(r.n||'').trim()||'Mahlzeit '+(i+1),zName=z=>find(z.id)?.n||z.n||'Unbekannt',g2=v=>+(+v||0).toFixed(2);
const planDa=p=>p.m.some(r=>r.z.length)||p.w.length>0||!!p.note.trim();
// Am Ende steht immer genau eine leere Zeile
function planPutz(p){while(p.m.length&&!p.m.at(-1).z.length&&!p.m.at(-1).n)p.m.pop();p.m.push({n:'',z:[]})}
function planFix(p){const L=z=>(Array.isArray(z)?z:[]).filter(x=>x&&x.id).map(x=>({id:String(x.id),g:x.g??'',...(x.n?{n:String(x.n)}:{})}));p=p&&typeof p==='object'?p:{};const o={m:(Array.isArray(p.m)?p.m:[]).map(r=>({n:String(r?.n||'').slice(0,40),z:L(r?.z)})),w:L(p.w),note:String(p.note||'')};planPutz(o);return o}
// Summe je Zutat und Tag, die Wochenangabe zählt mit einem Siebtel
function planSum(p){const M=new Map,add=(z,f)=>M.set(z.id,(M.get(z.id)||0)+(+z.g||0)*f);for(const r of p.m)for(const z of r.z)add(z,1);for(const z of p.w)add(z,1/7);return M}
const planRow=k=>k==='w'?dog().plan.w:dog().plan.m[k].z;
const planR=()=>dog().rows.filter(r=>find(r.id));
function planOpt(k,z){const s=planSum(dog().plan),R=planR(),L=R.filter(r=>!z.some(x=>x.id===r.id));return`<option value="">${R.length?L.length?'+ Zutat wählen':'alle Zutaten gewählt':'Ration ist leer'}</option>${L.map(r=>{const rest=g2((+r.g||0)-(s.get(r.id)||0));return`<option value="${esc(r.id)}">${esc(zName(r))} (${rest>.05?'noch '+nf(k==='w'?rest*7:rest,1)+(k==='w'?' g je Woche':' g'):'verplant'})</option>`}).join('')}`}
function planRows(){
  const d=dog(),p=d.plan,R=planR(),wahl=(k,z)=>`<select data-pz="${k}" aria-label="Zutat hinzufügen: ${k==='w'?'Wochenangabe':esc(mName(p.m[k],k))}"${R.some(r=>!z.some(x=>x.id===r.id))?'':' disabled'}>${planOpt(k,z)}</select>`;
  const zellen=(k,z)=>z.map((x,i)=>`<div class="pz"><span>${esc(zName(x))}${k==='w'?`<small id="pw${i}"></small>`:''}</span><span class="g"><input id="pg${k}-${i}" data-pg="${k}" data-i="${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(x.g)}" aria-label="Gramm ${k==='w'?'je Woche ':''}${esc(zName(x))}">g</span><button class="alt x" data-px="${k}" data-i="${i}" aria-label="${esc(zName(x))} entfernen">${ic('x')}</button></div>`).join('')+wahl(k,z);
  $('ptab').innerHTML=`<div class="pr ph"><b>Mahlzeit</b><b>Zutaten und Mengen</b></div>${p.m.map((r,i)=>`<div class="pr"><div><input id="pn${i}" data-pn="${i}" maxlength="40" value="${esc(mName(r,i))}" aria-label="Name der Mahlzeit ${i+1}"></div><div>${zellen(i,r.z)}</div></div>`).join('')}<div class="pr pw"><div><b>Wochenangabe</b><small>Menge für 7 Tage</small></div><div>${zellen('w',p.w)}</div></div>`;
  $('prat').innerHTML=R.length?R.map(r=>`<div><span>${esc(zName(r))}</span><b>${nf(+r.g||0,1)} g</b></div>`).join('')+`<div class="sum"><span>Summe</span><b>${nf(R.reduce((a,r)=>a+(+r.g||0),0),1)} g</b></div>`:'<p class="sub">Lege im Reiter „Ration“ zuerst Zutaten an.</p>';
  $('pnote').value=p.note;planOut()}
function planOut(){
  const d=dog(),p=d.plan,s=planSum(p),R=d.rows.filter(r=>find(r.id));p.w.forEach((x,i)=>{const c=$('pw'+i);if(c)c.textContent=`= ${nf((+x.g||0)/7,1)} g am Tag`});
  const soll=new Map(R.map(r=>[r.id,+r.g||0])),ids=[...soll.keys(),...[...s.keys()].filter(i=>!soll.has(i))],nm=i=>find(i)?.n||[...p.m.flatMap(r=>r.z),...p.w].find(z=>z.id===i)?.n||'Unbekannt';let offen=0;
  const Z=ids.map(i=>{const a=s.get(i)||0,b=soll.get(i),x=b==null?null:a-b,ok=x!=null&&Math.abs(x)<.06;if(!ok)offen++;return{k:ok?'ok':x==null||x>0?'over':'low',z:[esc(nm(i)),nf(a,1)+' g',b==null?'–':nf(b,1)+' g',`<b>${ok?'vollständig':x==null?'nicht in der Ration':x<0?`fehlen ${nf(-x,1)} g`:`${nf(x,1)} g zu viel`}</b>`]}});
  const A=[...s.values()].reduce((a,b)=>a+b,0),B=[...soll.values()].reduce((a,b)=>a+b,0);
  $('psum').innerHTML=ids.length?tafel('Summe je Zutat',['Zutat','Plan','Ration','Prüfung'],[...Z,{k:'fett',z:['Summe',nf(A,1)+' g',nf(B,1)+' g',offen?offen+' offen':'alles verteilt']}]).replace(/(\d) g/g,'$1\u00a0g'):'<p class="sub">Noch nichts eingetragen.</p>';
  $('preset').disabled=!planDa(p)&&!p.m.some(r=>r.n)}
$('ptab').addEventListener('focusin',e=>{if(e.target.dataset.pn!=null)e.target.select()});
$('ptab').addEventListener('input',e=>{const p=dog().plan,t=e.target;
  if(t.dataset.pn!=null){const i=+t.dataset.pn,v=t.value.trim(),vor=p.m.length;p.m[i].n=v==='Mahlzeit '+(i+1)?'':v;planPutz(p);if(p.m.length!==vor&&i<p.m.length){const a=t.selectionStart,w=t.value;planRows();const n=$('pn'+i);n.value=w;n.focus();n.setSelectionRange(a,a)}save()}
  if(t.dataset.pg!=null){planRow(t.dataset.pg)[t.dataset.i].g=t.value;planOut();save()}});
$('ptab').addEventListener('change',e=>{const t=e.target,p=dog().plan;
  if(t.dataset.pn!=null){t.value=mName(p.m[t.dataset.pn]||{},+t.dataset.pn);return}
  if(t.dataset.pg!=null){for(const s of $('ptab').querySelectorAll('[data-pz]'))s.innerHTML=planOpt(s.dataset.pz,planRow(s.dataset.pz));return}
  const k=t.dataset.pz;if(k==null||!t.value)return;const id=t.value,rest=Math.max(0,g2((+dog().rows.find(r=>r.id===id)?.g||0)-(planSum(p).get(id)||0)));mark();
  const L=planRow(k);L.push({id,g:rest>.05?g2(k==='w'?rest*7:rest):'',n:zName({id})});planPutz(p);planRows();save();const f=$(`pg${k}-${L.length-1}`);f.focus();f.select()});
$('ptab').addEventListener('click',e=>{const k=e.target.dataset.px;if(k==null)return;const i=+e.target.dataset.i;mark();planRow(k).splice(i,1);planPutz(dog().plan);planRows();save();fokus($('ptab').querySelector(`[data-px="${k}"][data-i="${Math.max(0,i-1)}"]`)||$('ptab').querySelector(`[data-pz="${k}"]`))});
$('pnote').addEventListener('input',e=>{dog().plan.note=e.target.value;$('preset').disabled=false;save()});
$('preset').addEventListener('click',()=>frage('Tagesplan zurücksetzen?',`Alle Mahlzeiten, die Wochenangabe und die Notizen von ${dog().name||'diesem Hund'} werden gelöscht. Die Ration bleibt erhalten.`,'Tagesplan löschen',()=>{dog().plan=planFix();all();say('Tagesplan gelöscht.',true)}));
/* ---- Reiter ---- */
const TABS=['hund','futtermittel','ration','tagesplan','daten'];
function tab(k,focus){k={fertigfutter:'futtermittel',tagebuch:'tagesplan'}[k]||k;if(!TABS.includes(k))k='hund';aktiv=k;for(const t of TABS){$(t).hidden=t!==k;const b=$('t-'+t);b.setAttribute('aria-selected',t===k);b.tabIndex=t===k?0:-1}if(focus)$('t-'+k).focus();$('t-'+k).scrollIntoView({block:'nearest',inline:'nearest'});if(S){if(k==='tagesplan')planRows();else ZEIG[k](dog())}}
document.querySelector('.tabs').addEventListener('click',e=>{const k=e.target.dataset.tab;if(k&&location.hash.slice(1)!==k)location.hash=k;else if(k)tab(k)});
document.querySelector('.tabs').addEventListener('keydown',e=>{const i=TABS.indexOf(aktiv),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:-1}[e.key];if(n==null)return;e.preventDefault();const k=TABS[(n+TABS.length)%TABS.length];location.hash=k;tab(k,true)});
addEventListener('hashchange',()=>{say('');tab(location.hash.slice(1));const n=document.querySelector('.tabs');if(scrollY>n.offsetTop)scrollTo(0,n.offsetTop)});tab(location.hash.slice(1));
/* ---- 3D-Hund ---- */
let v3=null,v3x=false;
/* Schulterhöhe als Anteil der Endhöhe, Stützstellen [Alter in Tagen, Anteil], dazwischen linear.
   Pudel ab 8 Wochen nach Züchtertabellen, Geburt bis 8 Wochen geschätzt, „andere“ als Mittel beider Kurven */
const WUCHS={kleinpudel:[[0,.3],[28,.42],[56,.55],[91,.68],[122,.78],[183,.88],[274,.97],[365,1]],
  koenigspudel:[[0,.25],[28,.36],[56,.49],[91,.57],[122,.73],[183,.86],[274,.93],[365,.97],[548,.99],[730,1]],
  andere:[[0,.27],[28,.39],[56,.52],[91,.63],[122,.75],[183,.87],[274,.95],[365,.98],[548,1]]};
function wuchs(d){const a=d.birth?ageDays(d.birth):NaN,T=WUCHS[d.rasse]||WUCHS.andere;if(!(a>=0))return{g:1};const i=T.findIndex(x=>x[0]>a);if(i<0)return{g:1};const[p,q]=[T[i-1],T[i]];return{a,g:p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0])}}
// Skripte des 3D-Modells nachladen: erst wenn alles andere steht und nur das Modell, das gebraucht wird
const skript=n=>skript[n]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=n;s.onload=ok;s.onerror=()=>{skript[n]=null;no()};document.head.append(s)});
async function lade3(r){if(r==='andere')await skript('hund3d-andere.js');else{await skript('hund3d-daten.js');const a=window.HUND3D?.andere;if(a)HUND3D.andere??=a}await skript('hund3d.js');if(aktiv==='hund')dog3(dog())}
let alt3='';
function dog3(d){const c=$('dog3d'),da=!!WUCHS[d.rasse];if(da&&(typeof HUND3D==='undefined'||!HUND3D[d.rasse]||typeof Hund3D==='undefined'))setTimeout(()=>lade3(d.rasse).catch(()=>c.hidden=!v3),0);
  const on=typeof Hund3D!=='undefined'&&typeof HUND3D!=='undefined'&&!!HUND3D[d.rasse];if(on&&!v3&&!v3x){try{c.hidden=false;v3=Hund3D.view(c)}catch(e){console.error(e)}v3x=!v3}
  c.hidden=!da||v3x&&!v3;c.setAttribute('aria-label',on?`3D-Modell: ${{kleinpudel:'Kleinpudel im Puppy Clip',koenigspudel:'Großpudel in Moderner Schur'}[d.rasse]||'gemalter Pudel mit Pompons an den Pfoten'}, Farbe ${$('d-farbe').selectedOptions[0]?.textContent||'Schwarz'}. Zum Drehen ziehen oder Pfeiltasten nutzen.`:'');const w=wuchs(d),t=w.g<.985?`${w.a<7?'Neugeboren':w.a<14?'Mit 1 Woche':w.a<112?`Mit ${Math.floor(w.a/7)} Wochen`:`Mit ${Math.floor(w.a/30.4)} Monaten`} etwa ${nf(w.g*100)}\u00a0% der Endgröße`:'';$('dog3dinfo').textContent=t;$('dog3dinfo').hidden=!t||c.hidden;if(t)c.setAttribute('aria-label',c.getAttribute('aria-label')+' '+t+'.');const n=[d.rasse,d.farbe,w.g].join();if(on&&v3&&n!==alt3){alt3=n;v3.show(d.rasse,d.farbe,w.g)}}
