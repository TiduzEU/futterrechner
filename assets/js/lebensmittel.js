/* Lebensmittel, Einheiten und Felder. Hilfsfunktionen für alle folgenden Dateien */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),NF=[0,1,2,3].map(d=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:d})),nf=(v,d=0)=>NF[d].format(v),sm=v=>nf(v,v<1?2:v<20?1:0);
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const uid=()=>'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),clone=o=>JSON.parse(JSON.stringify(o)),num=v=>v===''||v==null?null:+v;
/* ---- Lebensmittel ---- */
const GR={B:'Brot',C:'Getreide',D:'Gebäck',E:'Ei und Teigwaren',F:'Obst',G:'Gemüse',H:'Hülsenfrüchte, Nüsse, Samen',K:'Kartoffeln und Pilze',M:'Milchprodukte',N:'Getränke',P:'Alkoholisches',Q:'Fette und Öle',R:'Würzmittel und Zusätze',S:'Süßwaren',T:'Fisch',U:'Fleisch',V:'Wild, Geflügel, Innereien',W:'Wurst',X:'Gerichte, pflanzlich',Y:'Gerichte, tierisch'};
const UNFIT='BDNPSWXY',BF=BLS_FELDER.split('|');
// Beim Start nur Nummer und Name lesen. Die Nährwerte einer Zeile kommen erst dazu, wenn sie gebraucht werden.
const ZEILEN=BLS_DATEN.split('\n'),ZUS=BLS_ZUSATZ.split('\n');
const FOODS=ZEILEN.map((l,i)=>{const a=l.indexOf('|');return{id:l.slice(0,a),n:l.slice(a+1,l.indexOf('|',a+1)),g:GR[l[0]]||'',s:'BLS',_:i}}).concat(USDA.map(f=>({...f,s:f.id==='caco3'?'berechnet':'USDA'})));
const SEL=new Map(SELEN.flatMap(s=>s[3].split(' ').map(c=>[c,s])));
const voll=o=>{if(o._>=0){const a=ZEILEN[o._].split('|'),z=ZUS[o._].split('|');BF.forEach((k,i)=>{if(a[i+2]!=='')o[k]=+a[i+2]});if(z[0]!=='')o.bio=+z[0];if(z[1]!=='')o.vc=+z[1];if(o.ret==null&&o.a!=null)o.ret=o.a;o._=-1;
  // Fehlende Aminosäuren aus dem USDA-Muster, umgerechnet auf das Protein. Vorhandene BLS-Werte bleiben
  const E=AMINO[o.id.slice(0,4)],e=E&&o.prot!=null?Object.keys(E[2]).filter(k=>o[k]==null):[];if(e.length){for(const k of e)o[k]=+(E[2][k]*o.prot).toPrecision(3);o.erg=e;o.von=E[1];o.q='BLS + USDA '+E[0]}
  // Selen fehlt im BLS ganz. Quelle steht in seq: [MRI oder SR, Name, je 100 g]
  const s=SELEN_OHNE.has(o.id)?null:SEL.get(o.id.slice(0,4));if(s&&o.se==null&&(s[4]||o.prot!=null)){o.se=+(s[4]?s[2]:s[2]*o.prot).toPrecision(3);o.seq=[s[0],s[1],s[4]];o.q=(o.q||'BLS')+' + Selen '+(s[0]==='MRI'?'MRI':'USDA')}}return o};
// Sicherungen von vor der Ergänzung haben dort leere Felder. Das ist keine Änderung des Nutzers
const altLeer=(b,q,k,v)=>k==='se'?v==null&&!!b.seq&&!/Selen/.test(q):v==null&&!!b.q&&q===b.s&&(b.erg||AAK).includes(k);
const BM=new Map(FOODS.map(f=>[f.id,f])),BASE={has:i=>BM.has(i),get:i=>{const f=BM.get(i);return f&&voll(f)}};
const TOX=/zwiebel|knoblauch|lauch|porree|schalotte|schoko|kakao|nougat|weintraube|traubensaft|traubendicksaft|rosine|sultanin|korinth|avocado|macadamia|xylit|kaffee|espresso/i;
// Auch der BLS-Ursprung in der Notiz zählt, falls das Futter umbenannt wurde
const bad=f=>{const n=f.n+' '+(f.feed?.note?.match(/vorbefüllt aus BLS 4\.0: (.*?) \(/)?.[1]||'');return TOX.test(n)||f.xyl>.1||f.alc>.5?'für Hunde giftig':/schwein/i.test(n)&&/\broh\b|tiefgefroren$/i.test(n)?'Schwein nicht roh füttern (Aujeszky-Virus)':'';};
let TIPS;const tipListe=()=>TIPS??=FOODS.filter(f=>f.s!=='BLS'||('CFGKMQTUV'.includes(f.id[0])&&/( roh|gekocht|gedünstet)$|^[^,]*$/.test(f.n)||f.id==='R114000')&&!/angereichert|Pulver|getrocknet|Loganbeere/.test(f.n)).map(voll).filter(f=>!bad(f));
/* ---- Felder ---- */
const MACRO=[['prot','Protein'],['fat','Fett'],['fib','Rohfaser'],['ash','Rohasche'],['h2o','Feuchte']];
const AMI=[['arg','Arginin'],['cys','Cystein'],['his','Histidin'],['ile','Isoleucin'],['leu','Leucin'],['lys','Lysin'],['met','Methionin'],['phe','Phenylalanin'],['thr','Threonin'],['trp','Tryptophan'],['tyr','Tyrosin'],['val','Valin']],AAK=AMI.map(a=>a[0]);
const MIN=[['ca','Calcium'],['p','Phosphor'],['cl','Chlorid'],['k','Kalium'],['mg','Magnesium'],['na','Natrium']];
const FA=[['n3','Omega-3-Fettsäuren'],['ala','Linolensäure (ALA)'],['epa','EPA'],['dha','DHA'],['n6','Omega-6-Fettsäuren'],['la','Linolsäure (LA)']];
const SP=[['fe','Eisen'],['j','Jod'],['cu','Kupfer'],['mn','Mangan'],['se','Selen'],['zn','Zink']];
const VI=[['a','Vitamin A'],['b1','Vitamin B1'],['b2','Vitamin B2'],['b3','Niacin (B3)'],['b5','Pantothensäure (B5)'],['b6','Vitamin B6'],['bio','Biotin (B7)'],['b9','Folsäure (B9)'],['b12','Vitamin B12'],['vc','Vitamin C'],['d','Vitamin D'],['e','Vitamin E'],['cho','Cholin']],TR=[...SP,...VI];
const MICRO=[...AMI,...MIN,...TR,...FA],COMP=[...MACRO,...MICRO];
/* Einheiten: Gramm je 100 g Futter. IE nur bei Vitamin A (0,3 µg Retinol), D (0,025 µg) und E (1 mg Tocopherylacetat) */
const UNIT={'%':1,'g/kg':.1,'mg/kg':1e-4,'µg/kg':1e-7},IE={a:3e-7,d:2.5e-8,e:1e-3},INT={mg:1e-3,'µg':1e-6,g:1};
const uG=(u,k)=>u==='IE/kg'?IE[k]/10:UNIT[u]||1,iG=k=>IE[k]||INT[(NUT.find(n=>n[0]===k)||[])[2]]||1;
const units=k=>[...Object.keys(UNIT),...(IE[k]?['IE/kg']:[])];
const amt=(f,k)=>+((num(f[k])||0)*uG(f.u?.[k]||'%',k)/iG(k)).toPrecision(8); // interne Einheit je 100 g
// Leere Aminosäuren sind unbekannt und nicht 0, denn auf der Packung stehen sie fast nie
const mik=(f,k)=>AAK.includes(k)&&num(f[k])==null?null:amt(f,k);
const mac=(f,k)=>k==='h2o'&&num(f[k])==null?10:amt(f,k);
const NV0=[['ret','Retinol, IE'],['xyl','Xylit, g'],['alc','Alkohol, g']];
const EDIT=[['kcal','Energie, kcal'],['prot','Protein, g'],['fat','Fett, g'],['nfe','Kohlenhydrate, g'],['fib','Ballaststoffe, g'],['ash','Rohasche, g'],['h2o','Wasser, g'],...[['arg','Arginin'],['his','Histidin'],['ile','Isoleucin'],['leu','Leucin'],['lys','Lysin'],['met','Methionin'],['cys','Cystein'],['phe','Phenylalanin'],['tyr','Tyrosin'],['thr','Threonin'],['trp','Tryptophan'],['val','Valin']].map(([k,l])=>[k,l+', g']),...NUT.slice(2,27).map(n=>[n[0],n[1]+', '+n[2]]),['n3','Omega-3 gesamt, g'],['ala','Linolensäure (ALA), g'],['epa','EPA, g'],['dha','DHA, g'],['n6','Omega-6 gesamt, g'],['la','Linolsäure (LA), g']],VK=[...EDIT.map(e=>e[0]),'ret','xyl','alc'];
[MACRO,MIN,SP,VI,FA,,AMI].forEach((G,i)=>$('g'+i).innerHTML=G.map(([k,l])=>`<label>${l}<span><input id="f-${k}" type="number" min="0" step="any" inputmode="decimal"><select id="u-${k}" aria-label="Einheit ${l}">${units(k).map(u=>`<option>${u}</option>`).join('')}</select></span></label>`).join(''));
$('g5').innerHTML=[['price','Preis je Packung, €'],['pack','Inhalt je Packung, g']].map(([k,l])=>`<label>${l}<input id="f-${k}" type="number" min="0" step="any" inputmode="decimal"></label>`).join('');
const DF=['name','rasse','farbe','birth','w','ideal','act','group','status','breed','norm','en','nrcf','pups','week'],FF=['brand','name','en',...COMP.map(m=>m[0]),'price','pack','note','cat'];
