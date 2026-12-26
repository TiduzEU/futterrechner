/* ---- Speichern und laden ---- */
const pick=f=>{const o={id:String(f.id),n:String(f.n||'Zutat').slice(0,120),g:String(f.g||'').slice(0,60),s:String(f.q||f.s||'').slice(0,40)};for(const k of VK)if(f[k]!=null&&isFinite(f[k]))o[k]=+f[k];if(f.feed&&typeof f.feed==='object')o.feed=clone(f.feed);return o};
const cleanMods=m=>Object.fromEntries(Object.entries(m||{}).filter(([i,v])=>v&&typeof v==='object').map(([i,v])=>[i,Object.fromEntries(VK.filter(k=>k in v&&(v[k]===null||isFinite(v[k]))).map(k=>[k,v[k]===null?null:+v[k]]))]));
const inputs=d=>{const{saves,diary,plan,...x}=clone(d);return x};
act('calcsave',()=>{const d=dog();d.saves.unshift({id:uid(),name:$('calcname').value.trim()||'Ration '+stamp(),date:stamp(),dog:inputs(d),foods:[...new Set([...d.rows.map(r=>r.id),...planSum(d.plan).keys()])].map(find).filter(Boolean).map(pick),res:ergebnis(),...(planDa(d.plan)?{plan:clone(d.plan)}:{})});$('calcname').value='';say('Ration gespeichert.',true)});
act('setsave',()=>{S.sets.unshift({id:uid(),name:$('setname').value.trim()||'Zutatenwerte '+stamp(),date:stamp(),mods:clone(S.mods),own:clone(S.own)});$('setname').value='';say('Zutatenwerte gespeichert.')});
function loadCalc(o){
  const d=dog();Object.assign(d,dog0(),clone(o.dog),{saves:d.saves,diary:d.diary,plan:o.plan?planFix(clone(o.plan)):d.plan});d.feed=mig(d.feed||{mode:'an'});let n=0;
  for(const f of o.foods||[]){
    const b=raw(f.id);if(!b){const x=pick(f);if(x.feed)x.feed=mig(x.feed);S.own.push(x);continue}
    const c=pick(find(f.id)),diff=VK.some(k=>(c[k]??null)!==(f[k]??null)&&!altLeer(b,f.s,k,f[k]));if(!diff)continue;n++;
    if(!BASE.has(f.id)){Object.assign(b,Object.fromEntries(VK.map(k=>[k,f[k]??null])));delete S.mods[f.id];continue}
    const m={};for(const k of VK)if((b[k]??null)!==(f[k]??null)&&!altLeer(b,f.s,k,f[k]))m[k]=f[k]??null;if(Object.keys(m).length)S.mods[f.id]=m;else delete S.mods[f.id]}
  say(`„${o.name}“ geladen${o.plan?', mit Tagesplan':''}.${n?` Bei ${n} Zutaten gelten wieder die damals gespeicherten Werte.`:''} Das Alter wird mit dem heutigen Datum gerechnet.`)}
function loadSet(o){const keep=S.own.filter(f=>!o.own.some(x=>x.id===f.id)&&S.dogs.some(d=>d.rows.some(r=>r.id===f.id)||Object.values(d.diary).some(t=>t.e.some(r=>r.id===f.id))||planSum(d.plan).has(f.id)));S.mods=clone(o.mods);S.own=[...clone(o.own),...keep];norm(S);say(`Zutatenwerte „${o.name}“ geladen. Sie ersetzen die bisherigen Änderungen.`)}
for(const[i,b]of[['calcname','calcsave'],['setname','setsave']])$(i).addEventListener('keydown',e=>{if(e.key==='Enter')$(b).click()});
const dated=n=>n+'_'+stamp().replace(' ','_').replace(':','');
async function toFile(name,data){
  try{if(dl){await dl.save({filename:name,data});return true}
    // Als installierte App auf iPad und iPhone: Teilen-Menü mit „In Dateien sichern“
    if(navigator.standalone&&navigator.canShare){const f=new File([data],name,{type:/\.csv$/.test(name)?'text/csv':/\.pdf$/.test(name)?'application/pdf':'application/json'});
      if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name!=='AbortError')throw e;return false}}}
    if(!window.claude){
      const a=document.createElement('a'),type=/\.csv$/.test(name)?'text/csv;charset=utf-8':/\.pdf$/.test(name)?'application/pdf':'application/json';
      // Firefox auf iPad und iPhone ignoriert a.download und nimmt den letzten Teil der Adresse als Dateinamen.
      // Deshalb steht der Name zusätzlich hinter #/. Der Link bleibt bewusst außerhalb der Seite, sonst fängt Firefox den Klick ab.
      const url=URL.createObjectURL(new Blob([data],{type})),U={ä:'ae',ö:'oe',ü:'ue',Ä:'Ae',Ö:'Oe',Ü:'Ue',ß:'ss'};
      a.href=url+'#/'+name.replace(/[äöüÄÖÜß]/g,c=>U[c]).replace(/[^\w.-]/g,'_');a.download=name;
      // Manche Browser zeigen PDFs an, statt sie zu laden. Dann in einem neuen Tab, damit die App offen bleibt. Mit „opener“ kann er die Datei aus dieser App auch lesen.
      if(type==='application/pdf'){a.target='_blank';a.rel='opener'}
      a.click();setTimeout(()=>URL.revokeObjectURL(url),12e4);return true}
  }catch{}
  say('Die Datei wurde nicht gespeichert. Versuche es noch einmal oder öffne die App in Safari, Chrome oder Firefox.')}
$('gespeichert').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b)return;const i=+b.dataset.i,a=b.dataset.do,o=(a.startsWith('calc')?dog().saves:S.sets)[i];if(!o)return;
  mark();if(a==='calcload')loadCalc(o);if(a==='setload')loadSet(o);if(a==='calcdel'){dog().saves.splice(i,1);say('Gelöscht.',true)}if(a==='setdel'){S.sets.splice(i,1);say('Gelöscht.',true)}all();if(a.endsWith('del')){const B=document.querySelectorAll(`[data-do="${a}"]`);fokus(B[Math.min(i,B.length-1)]||$(a.slice(0,-3)+'save'))}});
/* ---- Gesamtdaten als eine CSV mit Abschnitten ---- */
const NV=[...EDIT.map(([k,l])=>[k,k==='kcal'?'Energie, kcal (leer = berechnet)':l]),...NV0];
const hk=x=>low(x).replace(/\s*\([^)]*\)/,'').replace(/\s/g,'');
const cell=v=>{if(v==null)return'';if(typeof v==='number')return String(v).replace('.',',');v=String(v);if(/^[=+\-@\t]/.test(v))v="'"+v;return/[;,"\r\n\t]|^\s|\s$/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const unq=s=>s.replace(/^'(?=[=+\-@\t])/,'');
const pn=s=>{s=s.replace(/\s/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return/^\d*\.?\d+(e[+-]?\d+)?$/i.test(s)?+s:NaN};
const SELF={rasse:'Rasse',farbe:'Farbe',act:'Aktivität',group:'Haltung',status:'Status',breed:'Energiebedarf der Rasse',norm:'Bedarfswerte nach',en:'Energiebedarf nach',nrcf:'NRC-Kategorie'},DNUM={w:'Gewicht, kg',ideal:'Idealgewicht, kg',pups:'Welpen',week:'Säugewoche'};
const optT=(id,v)=>[...$(id).options].find(o=>o.value===String(v??''))?.textContent||'';
const chunk=o=>(JSON.stringify(o).match(/[^]{1,30000}/g)||[]).map(x=>'~'+x+'~'); // Excel fasst höchstens 32767 Zeichen je Zelle
const unchunk=a=>JSON.parse(a.filter(Boolean).map(x=>x.replace(/^~|~$/g,'')).join(''));
const FM={an:'aus Analyse',kcal:'kcal',kj:'kJ'};
function csvAll(){
  const out=[['Futterrechner Gesamtdaten','Version 1',stamp(),prof().name]],sec=(n,h,rows)=>{out.push([],['['+n+']'],h,...rows)};
  sec('Hunde',['Hund-Nr','Geöffnet','Name','Geburtsdatum',...Object.values(DNUM),...Object.values(SELF)],S.dogs.map((d,i)=>[i+1,i===S.cur?'ja':'',d.name,d.birth,...Object.keys(DNUM).map(k=>num(d[k])),...Object.keys(SELF).map(k=>optT('d-'+k,d[k]))]));
  sec('Rationen',['Hund-Nr','Hund','Zutat-ID','Zutat','Gramm am Tag'],S.dogs.flatMap((d,i)=>d.rows.map(x=>[i+1,d.name,x.id,find(x.id)?.n,num(x.g)])));
  sec('Tagesplan',['Hund-Nr','Hund','Zeile','Bezeichnung','Zutat-ID','Zutat','Gramm','Notiz'],S.dogs.flatMap((d,i)=>{const h=[i+1,d.name],p=d.plan;return[...p.m.flatMap((r,k)=>r.z.length?r.z.map(z=>[...h,k+1,r.n,z.id,zName(z),num(z.g),'']):r.n?[[...h,k+1,r.n,'','',null,'']]:[]),...p.w.map(z=>[...h,'Woche','Wochenangabe',z.id,zName(z),num(z.g),'']),...(p.note?[[...h,'Notiz','','','',null,p.note]]:[])]}));
  // Einträge aus dem früheren Tagebuch bleiben in der Sicherung erhalten
  if(S.dogs.some(d=>Object.keys(d.diary).length))sec('Tagebuch',['Hund-Nr','Hund','Datum','Mahlzeit','Zutat-ID','Zutat','Gramm','Notiz zum Tag'],S.dogs.flatMap((d,i)=>Object.keys(d.diary).sort().flatMap(k=>{const t=dayOf(d,k);return[...t.e.map(x=>[i+1,d.name,k,MEAL[x.m]||MEAL[1],x.id,find(x.id)?.n||x.n,num(x.g),'']),...(t.note?[[i+1,d.name,k,'','','',null,t.note]]:[])]})));
  const fr=(id,nr,f,o)=>[id,nr,f.brand,f.name,katOf(f),FM[f.mode]||FM.an,num(f.en),f.enu==='kj'?'kJ':f.enu==='kcal'?'kcal':'',...COMP.flatMap(([k])=>[num(f[k]),f.u?.[k]||'%']),o&&Math.abs(o.nfe-Math.max(0,calcFeed(f).e.nfe))>1e-4?o.nfe:null,num(f.price),num(f.pack),f.note];
  sec('Futter',['Futter-ID','Im Formular von Hund-Nr','Marke','Name','Kategorie','Energieangabe','Energie je 100 g','Energie Einheit',...COMP.flatMap(([,l])=>[l,'Einheit '+l]),'Kohlenhydrate, g (leer = berechnet)','Preis, €','Packung, g','Inhaltsstoffe'],[...S.own.filter(o=>o.feed).map(o=>fr(o.id,null,o.feed,o)),...S.dogs.map((d,i)=>fr('',i+1,d.feed))]);
  const F=[...S.own.filter(o=>!o.feed),...FOODS];
  sec('Nährwerte',['Zutat-ID','Name','Gruppe','Quelle','Geändert',...NV.map(e=>e[1])],F.map(b=>{const f=find(b.id);return[f.id,f.n,f.g,f.q||f.s,S.mods[f.id]?'ja':'',...NV.map(([k])=>f[k])]}));
  sec('Berechnungen',['Hund-Nr','Hund','Name','Datum','Bedarf, kcal','Ration, g','Ration, kcal','Daten (nicht ändern)'],S.dogs.flatMap((d,i)=>d.saves.map(o=>[i+1,d.name,o.name,o.date,o.res?.kcal,o.res?.g,o.res?.rk,...chunk(o)])));
  sec('Datensätze',['Name','Datum','Daten (nicht ändern)'],S.sets.map(o=>[o.name,o.date,...chunk(o)]));
  return'\ufeff'+out.map(x=>x.map(cell).join(';')).join('\r\n')+'\r\n';
}
const SECT=/^\[(Hunde|Rationen|Tagesplan|Tagebuch|Futter|Nährwerte|Berechnungen|Datensätze)\]$/;
const dateOf=b=>{const m=b.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/),i=m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:b;return/^\d{4}-\d\d-\d\d$/.test(i)?i:''};
function readAll(t){
  const hl=(t.match(/(?:^|\n)"?\[[^\]\n]+\]"?[;,\t]*\r?\n([^\n]*)/)||[])[1]||'',D=[';','\t',','].sort((a,b)=>hl.split(b).length-hl.split(a).length)[0];
  const P={};let c=null;
  for(const r of csv(t,D)){const m=r[0].match(SECT);if(m){c=P[m[1]]={h:null,r:[]};continue}if(!c||!r.some(Boolean))continue;if(!c.h)c.h=r.map(hk);else c.r.push(r.map(unq))}
  const err=[],spalte=new Map,sp=(n,l)=>{const k=n+'|'+l;let i=spalte.get(k);if(i===undefined)spalte.set(k,i=P[n].h.indexOf(hk(l)));return i},rows=n=>(P[n]?.r||[]).map(r=>({r,s:l=>{const i=sp(n,l);return i<0?undefined:r[i]??''},n(l){const v=this.s(l);if(v===undefined)return undefined;if(v==='')return null;const x=pn(v);if(isNaN(x)){err.push(`${n}, ${l}: „${v.slice(0,20)}“`);return undefined}return x}}));
  if(!Object.keys(P).length)throw 0;
  const fixId=i=>i&&!BASE.has(i)&&/^\d{4}$/.test(i)&&BASE.has('0'+i)?'0'+i:i; // Excel streicht führende Nullen
  if(P.Hunde){
    const old=S.dogs,nr=rows('Hunde').map(x=>[x.n('Hund-Nr'),x]).sort((a,b)=>(a[0]||1e9)-(b[0]||1e9)).map(a=>a[1]);if(!nr.length)throw 0;
    // Nummern aus der Datei auf Positionen abbilden, falls Zeilen gelöscht oder ergänzt wurden
    P.map=new Map(nr.map((x,i)=>[x.n('Hund-Nr'),i]));S.cur=0;
    S.dogs=nr.map((x,i)=>{const o=dog0(),name=x.s('Name')||'Hund',was=old.find(d=>d.name===name);o.name=name.slice(0,20);
      const b=x.s('Geburtsdatum')||'',bi=dateOf(b);if(bi)o.birth=bi;else if(b)err.push(`Hunde, Geburtsdatum: „${b.slice(0,20)}“`);
      for(const[k,l]of Object.entries(DNUM)){const v=x.n(l);if(v!=null)o[k]=k==='week'?String(v):v}
      for(const[k,l]of Object.entries(SELF)){let v=x.s(l);if(!v)continue;if(k==='rasse'&&low(v)==='königspudel')v='Großpudel';const p=[...$('d-'+k).options].find(q=>hk(q.textContent)===hk(v)||q.value===v||low(q.textContent)===low(v));if(p)o[k]=p.value;else err.push(`Hunde, ${l}: „${v.slice(0,20)}“`)}
      // „aktiv (130)“ und „jung, aktiv (140)“ eindeutig über den ganzen Text
      const nv=x.s(SELF.nrcf);if(nv){const p=[...$('d-nrcf').options].find(q=>low(q.textContent)===low(nv));if(p)o.nrcf=p.value}
      if(!x.s('Farbe'))o.farbe=was?.rasse===o.rasse?was.farbe:farbe0(o.rasse);
      if(x.s('Geöffnet')==='ja')S.cur=i;
      if(!P.Rationen)o.rows=was?.rows||[];if(!P.Futter&&was)o.feed=was.feed;if(!P.Berechnungen&&was)o.saves=was.saves;if(!P.Tagebuch&&was)o.diary=was.diary;if(!P.Tagesplan&&was)o.plan=was.plan;return o});
  }
  const dogAt=x=>{const i=x.n('Hund-Nr')??x.n('Im Formular von Hund-Nr');return P.map?S.dogs[P.map.get(i)]:S.dogs[(i||0)-1]};
  let nF=0,nN=0;
  if(P.Futter){
    S.own=S.own.filter(o=>!o.feed);
    for(const x of rows('Futter')){
      const f={mode:'an',u:{},brand:(x.s('Marke')||'').slice(0,60),name:(x.s('Name')||'').slice(0,80),note:(x.s('Inhaltsstoffe')||'').slice(0,4000)};
      const ka=x.s('Kategorie');if(ka!==undefined)f.cat=katFix(ka);
      const mo=low(x.s('Energieangabe')||'');f.mode=mo==='kcal'?'kcal':mo==='kj'?'kj':'an';f.en=x.n('Energie je 100 g')??'';const eu=low(x.s('Energie Einheit')||'');f.enu=eu==='kj'?'kj':eu==='kcal'?'kcal':f.mode==='an'?undefined:f.mode;
      if(f.mode!=='an'&&f.enu!==f.mode){if(f.en!=='')f.en=conv(f.mode==='kj'?f.en*KJ:f.en/KJ);f.enu=f.mode}
      for(const[k,l]of COMP){const v=x.n(l);if(v!=null)f[k]=v;const u=x.s('Einheit '+l);if(!u)continue;const p=units(k).find(q=>low(q)===low(u).replace('μ','µ'));if(p)f.u[k]=p;else err.push(`Futter, Einheit ${l}: „${u.slice(0,20)}“`)}
      const pr=x.n('Preis, €'),pa=x.n('Packung, g');if(pr!=null)f.price=pr;if(pa!=null)f.pack=pa;
      if(x.s('Im Formular von Hund-Nr')){const d=dogAt(x);if(d)d.feed=f;continue}
      if(!f.name&&!f.brand)continue;
      const o=feedFood(f,x.s('Futter-ID')||0),nf=x.n('Kohlenhydrate, g');if(nf!=null)o.nfe=nf;if(BASE.has(o.id)||S.own.some(q=>q.id===o.id))o.id=uid();S.own.push(o);nF++}
  }
  if(P['Nährwerte']){
    S.mods={};S.own=S.own.filter(o=>o.feed);const same=(a,b)=>a===b||a!=null&&b!=null&&Math.abs(a-b)<=1e-9*Math.max(Math.abs(a),Math.abs(b));
    for(const x of rows('Nährwerte')){
      const id=fixId(x.s('Zutat-ID')),b=BASE.get(id);
      if(b){const m={};for(const[k,l]of NV){const v=x.n(l);if(v!==undefined&&!same(v,b[k]??null)&&!altLeer(b,x.s('Quelle'),k,v))m[k]=v}if(Object.keys(m).length){S.mods[id]=m;nN++}continue}
      if(!x.s('Name'))continue;
      const o={id:id&&!S.own.some(q=>q.id===id)?id:uid(),n:x.s('Name').slice(0,120),g:(x.s('Gruppe')||'Eigene Zutat').slice(0,60),s:(x.s('Quelle')||'eigene Angabe').slice(0,30)};for(const[k,l]of NV){const v=x.n(l);if(v!=null)o[k]=v}
      for(const k of['prot','fat','nfe','fib'])o[k]??=0;if(o.a!=null)o.ret??=o.a;S.own.push(o);nN++}
  }
  let lost=0;
  if(P.Rationen){if(!P.Hunde)S.dogs.forEach(d=>d.rows=[]);for(const x of rows('Rationen')){const d=dogAt(x),nm=low(x.s('Zutat')||'');let id=fixId(x.s('Zutat-ID'));if(!raw(id))id=[...S.own,...FOODS].find(f=>low(f.n)===nm)?.id;const g=x.n('Gramm am Tag');if(!d||!id){lost++;continue}if(!d.rows.some(r=>r.id===id))d.rows.push({id,g:g??0})}}
  if(P.Tagesplan){S.dogs.forEach(d=>d.plan={m:[],w:[],note:''});for(const x of rows('Tagesplan')){const d=dogAt(x),k=low(x.s('Zeile')||'');if(!d){lost++;continue}const p=d.plan;if(k==='notiz'){p.note=(x.s('Notiz')||'').slice(0,2000);continue}
    let id=fixId(x.s('Zutat-ID'));const nm=x.s('Zutat')||'';if(nm&&!raw(id))id=[...S.own,...FOODS].find(f=>low(f.n)===low(nm))?.id||id;const z=id?{id,g:x.n('Gramm')??'',n:nm.slice(0,140)}:null;
    if(k==='woche'){if(z)p.w.push(z);continue}const i=pn(k)-1;if(!(i>=0&&i<200)){lost++;continue}while(p.m.length<=i)p.m.push({n:'',z:[]});p.m[i].n=(x.s('Bezeichnung')||'').slice(0,40);if(z)p.m[i].z.push(z)}}
  if(P.Tagebuch){if(!P.Hunde)S.dogs.forEach(d=>d.diary={});for(const x of rows('Tagebuch')){const d=dogAt(x),k=dateOf(x.s('Datum')||'');if(!d||!k){lost++;continue}const t=d.diary[k]??={e:[],note:''},no=x.s('Notiz zum Tag');if(no)t.note=no.slice(0,2000);let id=fixId(x.s('Zutat-ID'));const nm=x.s('Zutat')||'';if(!id&&!nm)continue;if(!raw(id))id=[...S.own,...FOODS].find(f=>low(f.n)===low(nm))?.id||id;if(!id){lost++;continue}t.e.push({id,n:nm.slice(0,140),g:x.n('Gramm')??0,m:Math.max(1,MEAL.indexOf(x.s('Mahlzeit')))})}}
  const js=(x,i)=>{try{return unchunk(x.r.slice(i))}catch{lost++;return null}};
  if(P.Berechnungen){if(!P.Hunde)S.dogs.forEach(d=>d.saves=[]);const i=P.Berechnungen.h.findIndex(q=>q.startsWith('daten'));for(const x of rows('Berechnungen')){const o=js(x,i),d=dogAt(x);if(o?.dog&&d)d.saves.push({id:uid(),name:String(x.s('Name')||o.name).slice(0,60),date:String(o.date||''),dog:o.dog,...(o.plan?{plan:planFix(o.plan)}:{}),foods:(o.foods||[]).map(pick),res:o.res?.nut?o.res:null})}}
  if(P['Datensätze']){S.sets=[];const i=P['Datensätze'].h.findIndex(q=>q.startsWith('daten'));for(const x of rows('Datensätze')){const o=js(x,i);if(o)S.sets.push({id:uid(),name:String(x.s('Name')||o.name).slice(0,60),date:String(o.date||''),mods:cleanMods(o.mods),own:(o.own||[]).map(pick)})}}
  norm(S);
  hinweis=`${lost?` ${lost} Einträge ließen sich nicht zuordnen.`:''}${err.length?` ${err.length} Felder waren nicht lesbar, zum Beispiel ${err.slice(0,3).join('; ')}.`:''}`.trim();
  return`Geladen: ${[P.Hunde&&'Hunde: '+S.dogs.length,P.Futter&&'Futter: '+nF,P['Nährwerte']&&'geänderte oder eigene Zutaten: '+nN,...['Rationen','Tagesplan','Tagebuch','Berechnungen','Datensätze'].filter(n=>P[n]).map(n=>n==='Berechnungen'?'gespeicherte Rationen':n)].filter(Boolean).join(', ')}.${hinweis&&' '+hinweis} „Rückgängig“ stellt den vorherigen Stand wieder her.`;
}
$('csvall').addEventListener('click',async()=>{if(await toFile(dated('Futterrechner_Sicherung')+'.csv',csvAll())){prof().exp=stamp();saveP();expOut()}});
const CSV=['Marke','Name',...MACRO.map(m=>m[1]+', %'),'kcal je 100 g',...MICRO.map(([k,l])=>l+', '+OLDU(k)),'Preis, €','Packung, g','Inhaltsstoffe'],CK=['brand','name',...MACRO.map(m=>m[0]),'en',...MICRO.map(m=>m[0]),'price','pack','note'];
function csv(t,D=';'){const R=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===D||x==='\n'){R[R.length-1].push(c.trim());c='';if(x==='\n')R.push([])}else if(x!=='\r')c+=x}R[R.length-1].push(c.trim());return R}
function importText(t){
  t=t.replace(/^\ufeff/,'').trim();if(!t)throw 0;
  if(/(^|\n)"?\[(Hunde|Rationen|Tagesplan|Tagebuch|Futter|Nährwerte|Berechnungen|Datensätze)\]/.test(t))return readAll(t);
  if(t[0]!=='{'){
    const[h,...R]=csv(t),ix=CSV.map(c=>h.findIndex(x=>hk(x)===hk(c)));if(ix[1]<0)throw 0;
    let n=0,bad=0;for(const r of R){if(!r[ix[1]])continue;const f={mode:'an'};CK.forEach((k,i)=>{const v=ix[i]<0?'':r[ix[i]]||'';if(['brand','name','note'].includes(k))f[k]=v.slice(0,k==='note'?4000:80);else if(v!==''&&isFinite(v.replace(',','.')))f[k]=+v.replace(',','.')});if(f.en)f.mode='kcal';const F=mig(f),{e}=calcFeed(F);if(!(e.kcal>0)||over(f,e)){bad++;continue}putOwn(F);n++}
    return`${n} Futtermittel geladen.${bad?` ${bad} Zeilen übersprungen, weil die Angaben nicht stimmen können.`:''}`}
  const j=JSON.parse(t),o=j.daten;if(j.format!=='futterrechner'||!o)throw 0;
  if(j.typ==='alles'){if(!valid(o))throw 0;o.own=o.own.map(pick);o.mods=cleanMods(o.mods);S=norm(o);S.cur=Math.min(+S.cur||0,S.dogs.length-1);return'Sicherung geladen.'}
  if(j.typ==='zutaten'){const x={id:uid(),name:String(o.name||'Datensatz').slice(0,60),date:String(o.date||stamp()),mods:cleanMods(o.mods),own:(o.own||[]).map(pick)};S.sets.unshift(x);loadSet(x);return}
  if(j.typ==='berechnung'&&o.dog){const x={id:uid(),name:String(o.name||'Berechnung').slice(0,60),date:String(o.date||stamp()),dog:o.dog,foods:(o.foods||[]).map(pick),res:o.res?.nut?o.res:null};let i=S.dogs.findIndex(d=>d.name===o.dog.name);if(i<0){S.dogs.push({...dog0(),name:String(o.dog.name||'Hund')});i=S.dogs.length-1}S.cur=i;dog().saves.unshift(x);loadCalc(x);return}
  throw 0}
/* ---- Laden: überschreiben oder nur ergänzen ---- */
const ARTEN={hund:['Hund','Hunde'],futter:['Futtermittel','Futtermittel'],zutat:['eigene Zutat','eigene Zutaten'],wert:['Lebensmittel mit eigenen Werten','Lebensmittel mit eigenen Werten'],ration:['Zutat in einer Ration','Zutaten in Rationen'],plan:['Eintrag im Tagesplan','Einträge im Tagesplan'],tag:['Tagebucheintrag','Tagebucheinträge'],calc:['gespeicherte Ration','gespeicherte Rationen'],set:['Stand der Zutatenwerte','Stände der Zutatenwerte']};
const nah=(a,b)=>a===b||a!=null&&b!=null&&Math.abs(a-b)<=1e-6*Math.max(Math.abs(a),Math.abs(b)),leer=v=>v==null||String(v).trim()==='',text=v=>String(v??'').replace(/\r/g,'').trim();
// Übernimmt nur nicht leere Angaben. Rückgabe: Hat sich etwas geändert?
function mischFutter(a,b){let neu=false;
  for(const k of['brand','name','note'])if(!leer(b[k])&&text(a[k])!==text(b[k])){a[k]=b[k];neu=true}
  if(!leer(b.cat)&&tief(a.cat)!==tief(b.cat)){a.cat=b.cat;neu=true}
  for(const k of['price','pack'])if(num(b[k])!=null&&!nah(num(a[k]),num(b[k]))){a[k]=num(b[k]);neu=true}
  a.u??={};for(const[k]of COMP)if(num(b[k])!=null&&(num(a[k])==null||!nah(amt(a,k),amt(b,k)))){a[k]=num(b[k]);a.u[k]=b.u?.[k]||'%';neu=true}
  if(b.mode&&b.mode!=='an'&&num(b.en)!=null&&(a.mode!==b.mode||!nah(num(a.en),num(b.en)))){a.mode=a.enu=b.mode;a.en=num(b.en);neu=true}
  return neu}
const eigenKh=o=>Math.abs(o.nfe-Math.max(0,calcFeed(o.feed).e.nfe))>1e-4?o.nfe:null;
/* Ergänzt A um alles, was in B neu oder anders ist. Aus A wird nie etwas gelöscht. */
function ergaenze(A,B){
  const Z=clone(A);B=clone(B);const neu={},anders={},plus=(o,k)=>o[k]=(o[k]||0)+1,ids=new Map,id=i=>ids.get(i)||i;
  for(const o of B.own){
    const n=o.feed?full1(o.feed):o.n,da=Z.own.find(x=>x.id===o.id&&!x.feed===!o.feed)||Z.own.find(x=>!x.feed===!o.feed&&tief(x.feed?full1(x.feed):x.n)===tief(n)),art=o.feed?'futter':'zutat';
    if(!da){if(Z.own.some(x=>x.id===o.id)){const i=uid();ids.set(o.id,i);o.id=i}Z.own.push(o);plus(neu,art);continue}
    ids.set(o.id,da.id);let x=false;
    if(o.feed){const f=clone(da.feed),kh=eigenKh(o),kh0=eigenKh(da);x=mischFutter(f,o.feed)||kh!=null&&!nah(kh,da.nfe);if(x){const L=MICRO.filter(([k])=>da[k]===null&&num(f[k])==null),n=feedFood(f,da.id);for(const[k]of L)n[k]=null;if((kh??kh0)!=null)n.nfe=kh??kh0;Z.own[Z.own.indexOf(da)]=n}}
    else{for(const k of['n','g'])if(!leer(o[k])&&da[k]!==o[k]){da[k]=o[k];x=true}for(const k of VK)if(o[k]!=null&&!nah(da[k]??null,o[k])){da[k]=o[k];x=true}}
    if(x)plus(anders,art)}
  for(const[i,m]of Object.entries(B.mods)){const a=Z.mods[i];if(!a){Z.mods[i]=m;plus(neu,'wert');continue}let x=false;for(const k in m)if(!(k in a)||!nah(a[k],m[k])){a[k]=m[k];x=true}if(x)plus(anders,'wert')}
  const rechnung=o=>{const x=clone(o);for(const r of x.dog?.rows||[])r.id=id(r.id);for(const f of x.foods||[])f.id=id(f.id);if(x.plan)for(const z of[...x.plan.m.flatMap(r=>r.z),...x.plan.w])z.id=id(z.id);return x},kern=v=>Array.isArray(v)?v.map(kern):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).filter(k=>v[k]!=null).sort().map(k=>[k,kern(v[k])])):v,gleich=(a,b,K)=>K.every(k=>JSON.stringify(kern(a[k]??null))===JSON.stringify(kern(b[k]??null)));
  const liste=(a,b,K,art)=>{for(const o of b){const i=a.findIndex(x=>x.name===o.name&&x.date===o.date);if(i<0){a.push(o);plus(neu,art)}else if(!gleich(a[i],o,K)){a[i]={...o,id:a[i].id};plus(anders,art)}}a.sort((p,q)=>String(q.date).localeCompare(String(p.date)))};
  const weg=new Set;
  for(const d of B.dogs){
    for(const r of d.rows)r.id=id(r.id);for(const z of[...d.plan.m.flatMap(r=>r.z),...d.plan.w])z.id=id(z.id);for(const t of Object.values(d.diary))for(const e of t.e||[])e.id=id(e.id);d.saves=d.saves.map(rechnung);
    const da=Z.dogs.find(x=>!weg.has(x)&&tief(x.name)===tief(d.name));if(!da){weg.add(d);Z.dogs.push(d);plus(neu,'hund');continue}weg.add(da);let x=false;
    for(const k of DF)if(k!=='name'&&!leer(d[k])&&text(da[k])!==text(d[k])){da[k]=d[k];x=true}
    // Das Formular ist nur Arbeitsfläche: bei gleichem Futter abgleichen, ein leeres füllen
    if(blank(da.feed)&&!blank(d.feed)&&leer(da.feed.name)){da.feed=d.feed;x=true}else if(tief(full1(da.feed))===tief(full1(d.feed))&&mischFutter(da.feed,d.feed))x=true;
    if(x)plus(anders,'hund');
    for(const r of d.rows){const a=da.rows.find(q=>q.id===r.id);if(!a){da.rows.push(r);plus(neu,'ration')}else if(!nah(+a.g||0,+r.g||0)){a.g=r.g;plus(anders,'ration')}}
    // Tagesplan: Mahlzeiten mit gleichem Namen werden je Zutat abgeglichen
    {const p=da.plan,q=d.plan,mix=(A,B)=>{for(const z of B){const a=A.find(x=>x.id===z.id);if(!a){A.push(z);plus(neu,'plan')}else if(num(z.g)!=null&&!nah(num(a.g),num(z.g))){a.g=z.g;plus(anders,'plan')}}},alt=p.m.map((r,i)=>[tief(mName(r,i)),r]);
      q.m.forEach((r,i)=>{if(!r.z.length)return;const k=alt.findIndex(x=>x[0]===tief(mName(r,i)));if(k>=0)return mix(alt.splice(k,1)[0][1].z,r.z);const ziel={n:mName(r,i),z:[]};planPutz(p);p.m.splice(-1,0,ziel);mix(ziel.z,r.z)});
      mix(p.w,q.w);if(!leer(q.note)&&text(p.note)!==text(q.note)){plus(leer(p.note)?neu:anders,'plan');p.note=q.note}planPutz(p)}
    for(const[k,t]of Object.entries(d.diary)){const a=da.diary[k]??={e:[],note:''},frei=[...a.e];const nimm=f=>{const i=frei.findIndex(f);return i<0?null:frei.splice(i,1)[0]};
      const rest=(t.e||[]).filter(e=>!nimm(q=>q.id===e.id&&+q.m===+e.m&&nah(+q.g||0,+e.g||0)));
      for(const e of rest){const q=nimm(q=>q.id===e.id&&+q.m===+e.m);if(q){q.g=e.g;plus(anders,'tag')}else{a.e.push(e);plus(neu,'tag')}}a.e.sort((p,q)=>p.m-q.m);
      if(!leer(t.note)&&text(a.note)!==text(t.note)){plus(leer(a.note)?neu:anders,'tag');a.note=t.note}if(!a.e.length&&!a.note)delete da.diary[k]}
    liste(da.saves,d.saves,['dog','foods','res','plan'],'calc')}
  for(const s of B.sets)for(const f of s.own||[])f.id=id(f.id);liste(Z.sets,B.sets,['mods','own'],'set');
  return{Z,neu,anders}}
const zaehle=o=>Object.keys(ARTEN).filter(k=>o[k]).map(k=>`${nf(o[k])} ${ARTEN[k][o[k]===1?0:1]}`);
let hinweis='';
const istGanz=t=>/(^|\n)"?\[(Hunde|Rationen|Tagesplan|Tagebuch|Futter|Nährwerte|Berechnungen|Datensätze)\]/.test(t)||/"typ"\s*:\s*"alles"/.test(t);
function importFrage(t){
  const alt=S;let N,m;hinweis='';S=clone(S);
  try{m=importText(t);N=S}catch(e){if(e)console.error(e);N=null}
  S=alt;
  if(!N)return say('Diese Datei passt nicht. Erwartet wird eine CSV aus diesem Rechner.');
  const nimm=(s,x)=>{mark();S=s;all();say(x)};
  if(!istGanz(t))return nimm(N,m||'Geladen.'); // einzelne Futterliste oder ältere Teildatei: kommt immer nur dazu
  const E=ergaenze(S,N),neu=zaehle(E.neu),an=zaehle(E.anders),fort=zaehle(ergaenze(N,S).neu),li=L=>`<ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`,nix=!neu.length&&!an.length;
  $('imp').innerHTML=`<h2 id="impt">CSV laden</h2>${nix?'<p>Die Datei enthält nichts Neues und keine Änderungen.</p>':`${neu.length?`<b>Neu in der Datei</b>${li(neu)}`:''}${an.length?`<b>Geändert gegenüber deinen Daten</b>${li(an)}`:''}`}${fort.length?`<b>Steht nur hier in der App</b>${li(fort)}<p class="bad">Beim Überschreiben geht das verloren.</p>`:''}${hinweis?`<p class="sub">${esc(hinweis)}</p>`:''}
    <div class="btns"><button data-imp="plus"${nix?' disabled':''}>Nur ergänzen: Neues und Geändertes übernehmen</button><button data-imp="neu" class="alt">Alles überschreiben</button><button data-imp="" class="alt">Abbrechen</button></div>`;
  $('imp').onclick=e=>{const a=e.target.closest('[data-imp]')?.dataset.imp;if(a==null)return;$('imp').close();
    if(a==='neu')nimm(N,m);
    if(a==='plus'){const s=norm(E.Z);s.view=S.view;nimm(s,`Ergänzt. ${[neu.length?'Neu: '+neu.join(', '):'',an.length?'Geändert: '+an.join(', '):''].filter(Boolean).join('. ')}.${hinweis?' '+hinweis:''} „Rückgängig“ stellt den vorherigen Stand wieder her.`)}};
  $('imp').showModal()}
const readFile=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1252').decode(b)}}; // Excel speichert oft als ANSI
$('file').addEventListener('change',async e=>{const f=e.target.files[0];if(f){say('Die Datei wird gelesen …');await new Promise(r=>setTimeout(r,40));importFrage(await readFile(f));if($('msg').textContent.startsWith('Die Datei wird'))say('')}e.target.value=''});
/* ---- Datensätze ---- */
// Nur noch sichtbar, wenn aus früheren Versionen mehrere Datensätze vorhanden sind
function profOut(){$('prof').innerHTML=PR.list.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');$('prof').value=PR.cur;$('profbox').hidden=PR.list.length<2;oldOut();expOut()}
function expOut(){const x=prof().exp;$('expinfo').textContent=x?`Letzter Export: ${x.slice(0,10).split('-').reverse().join('.')} um ${x.slice(11)} Uhr.`:'Noch nicht exportiert.'}
async function openProf(id,fresh){await keep();PR.cur=id;saveP();let s=fresh;if(!s)try{s=JSON.parse(localStorage.getItem(keyOf(id)))}catch{}S=norm(valid(s)?s:empty());past=[];picked=null;all();profOut()}
const empty=()=>({cur:0,own:[],mods:{},sets:[],dogs:[{...dog0(),name:'Mein Hund'}]});
$('prof').addEventListener('change',async e=>{await openProf(e.target.value);say(`„${prof().name}“ ist geöffnet.`)});
$('old').addEventListener('click',async e=>{const k=e.target.dataset.old;if(!k)return;try{const v=await DB.get(k),s=JSON.parse(v.d);if(!valid(s))throw 0;mark();S=norm(s);all();say(`Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wiederhergestellt. „Rückgängig“ holt den vorigen zurück.`)}catch{say('Dieser Stand ließ sich nicht öffnen.')}});
// Zweites Fenster derselben App: Änderungen übernehmen statt überschreiben
addEventListener('storage',e=>{if(e.key!==keyOf(PR.cur)||!e.newValue)return;try{const s=JSON.parse(e.newValue);if(valid(s)&&e.newValue!==JSON.stringify(S)){S=norm(s);past=[];all()}}catch{}});
// Nach weiteren Eingaben würde „Rückgängig“ in der Meldung etwas anderes zurückholen, deshalb ausblenden
document.addEventListener('input',()=>{if(!$('msgundo').hidden)say('')});
/* ---- Helles und dunkles Design ---- */
// Ohne eigene Wahl gilt die Einstellung des Geräts. Die Wahl bleibt auf diesem Gerät und steht nicht in der CSV.
{const DM=matchMedia('(prefers-color-scheme:dark)'),W=document.documentElement,B=$('design'),
  zeig=()=>{const dk=(W.dataset.theme||(DM.matches?'dark':'light'))==='dark',t=dk?'Heller Modus':'Dunkler Modus';
    B.innerHTML=ic(dk?'sonne':'mond')+t;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',classic()?dk?'#54390a':'#f6bd3b':dk?'#1b332b':'#203c34');
    // Logo nach dem Hintergrund im Kopf: Premium ist dort immer dunkel, Classic nur im dunklen Design. Das Favicon folgt dem Design
    const v=dk||!classic()?'dunkel':'hell',src=`pudel-logo-${v}.svg`;if($('logo').getAttribute('src')!==src)$('logo').src=src;
    $('fav')?.setAttribute('href',dk?'IMG-20261226-WA0004.jpg':'IMG-20261226-WA0003.jpg');return dk};
  // Zwei Designs: Es gilt immer nur eines der beiden Stylesheets
  $('stil').value=classic()?'classic':'premium';
  $('stil').addEventListener('change',e=>{const v=e.target.value;W.dataset.stil=v;for(const n of['premium','classic'])$('css-'+n).media=n===v?'all':'not all';try{localStorage.setItem('futterrechner-stil',v)}catch{}zeig();ZEIG[aktiv](dog())});
  zeig();if(CSS.supports('color','light-dark(#fff,#000)')){B.hidden=false;zeig();DM.addEventListener('change',zeig);
    B.addEventListener('click',()=>{W.dataset.theme=zeig()?'light':'dark';zeig();try{localStorage.setItem('futterrechner-design',W.dataset.theme)}catch{}})}}
/* ---- Zahlenfelder ---- */
document.addEventListener('wheel',e=>{const a=document.activeElement;if(a?.type==='number'&&a===e.target)a.blur()},{passive:true});
// Firefox richtet sich nach der Sprache der Seite und versteht das Komma selbst
if((1.5).toLocaleString().includes('.')&&!CSS.supports('-moz-appearance','none'))document.addEventListener('beforeinput',e=>{if(e.data===','&&e.target.type==='number'){e.preventDefault();document.execCommand('insertText',false,'.')}});
/* ---- Start ---- */
async function boot(d){let s=d?.S,back='';if(!valid(s))try{s=JSON.parse(localStorage.getItem(keyOf(PR.cur)))}catch{}
  const have=valid(s);S=norm(have?s:start());all();profOut();window.rechnerBereit=true;
  // Hauptspeicher leer, aber ein Tagesstand vorhanden: automatisch zurückholen
  if(!have){clearTimeout(timer);dirty=false;try{const k=(await DB.keys()).filter(x=>x.startsWith(PR.cur+'|')).sort().pop();if(k){const v=JSON.parse((await DB.get(k)).d);if(valid(v)){S=norm(v);past=[];all();profOut();say(`Der letzte gesicherte Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wurde wiederhergestellt.`)}}}catch{}}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(boot):boot(hot?.data);
window.claude?.use?.('downloads').then(x=>dl=x,()=>{});
