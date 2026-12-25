/* ---- Speichern und laden ---- */
const pick=f=>{const o={id:String(f.id),n:String(f.n||'Zutat').slice(0,120),g:String(f.g||'').slice(0,60),s:String(f.s||'').slice(0,30)};for(const k of VK)if(f[k]!=null&&isFinite(f[k]))o[k]=+f[k];if(f.feed&&typeof f.feed==='object')o.feed=clone(f.feed);return o};
const cleanMods=m=>Object.fromEntries(Object.entries(m||{}).filter(([i,v])=>v&&typeof v==='object').map(([i,v])=>[i,Object.fromEntries(VK.filter(k=>k in v&&(v[k]===null||isFinite(v[k]))).map(k=>[k,v[k]===null?null:+v[k]]))]));
const inputs=d=>{const{saves,diary,...x}=clone(d);return x};
act('calcsave',()=>{const d=dog();d.saves.unshift({id:uid(),name:$('calcname').value.trim()||'Berechnung '+stamp(),date:stamp(),dog:inputs(d),foods:d.rows.map(r=>find(r.id)).filter(Boolean).map(pick),res:last&&clone(last)});$('calcname').value='';say('Berechnung gespeichert.')});
act('setsave',()=>{S.sets.unshift({id:uid(),name:$('setname').value.trim()||'Zutatenwerte '+stamp(),date:stamp(),mods:clone(S.mods),own:clone(S.own)});$('setname').value='';say('Zutatenwerte gespeichert.')});
function loadCalc(o){
  const d=dog();Object.assign(d,dog0(),clone(o.dog),{saves:d.saves,diary:d.diary});d.feed=mig(d.feed||{mode:'an'});let n=0;
  for(const f of o.foods||[]){
    const b=raw(f.id);if(!b){const x=pick(f);if(x.feed)x.feed=mig(x.feed);S.own.push(x);continue}
    const c=pick(find(f.id)),diff=VK.some(k=>(c[k]??null)!==(f[k]??null));if(!diff)continue;n++;
    if(!BASE.has(f.id)){Object.assign(b,Object.fromEntries(VK.map(k=>[k,f[k]??null])));delete S.mods[f.id];continue}
    const m={};for(const k of VK)if((b[k]??null)!==(f[k]??null))m[k]=f[k]??null;if(Object.keys(m).length)S.mods[f.id]=m;else delete S.mods[f.id]}
  say(`„${o.name}“ geladen.${n?` Bei ${n} Zutaten gelten wieder die damals gespeicherten Werte.`:''} Das Alter wird mit dem heutigen Datum gerechnet.`)}
function loadSet(o){const keep=S.own.filter(f=>!o.own.some(x=>x.id===f.id)&&S.dogs.some(d=>d.rows.some(r=>r.id===f.id)||Object.values(d.diary).some(t=>t.e.some(r=>r.id===f.id))));S.mods=clone(o.mods);S.own=[...clone(o.own),...keep];norm(S);say(`Zutatenwerte „${o.name}“ geladen. Sie ersetzen die bisherigen Änderungen.`)}
const fn=s=>String(s).replace(/[^\p{L}\d._-]+/gu,'_').slice(0,50);
const dated=n=>n+'_'+stamp().replace(' ','_').replace(':','');
async function toFile(name,data){
  try{if(dl){await dl.save({filename:name,data});return true}
    // Als installierte App auf iPad und iPhone: Teilen-Menü mit „In Dateien sichern“
    if(navigator.standalone&&navigator.canShare){const f=new File([data],name,{type:/\.csv$/.test(name)?'text/csv':'application/json'});
      if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name!=='AbortError')throw e;return false}}}
    if(!window.claude){
      const a=document.createElement('a'),type=/\.csv$/.test(name)?'text/csv;charset=utf-8':'application/json';
      // Firefox auf iPad und iPhone ignoriert a.download und nimmt den letzten Teil der Adresse als Dateinamen.
      // Deshalb steht der Name zusätzlich hinter #/. Der Link bleibt bewusst außerhalb der Seite, sonst fängt Firefox den Klick ab.
      const url=URL.createObjectURL(new Blob([data],{type})),U={ä:'ae',ö:'oe',ü:'ue',Ä:'Ae',Ö:'Oe',Ü:'Ue',ß:'ss'};
      a.href=url+'#/'+name.replace(/[äöüÄÖÜß]/g,c=>U[c]).replace(/[^\w.-]/g,'_');a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),12e4);return true}
  }catch{}
  say('Die Datei wurde nicht gespeichert. Versuche es noch einmal oder öffne die App in Safari, Chrome oder Firefox.')}
$('gespeichert').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b)return;const i=+b.dataset.i,a=b.dataset.do,o=(a.startsWith('calc')?dog().saves:S.sets)[i];if(!o)return;
  mark();if(a==='calcload')loadCalc(o);if(a==='setload')loadSet(o);if(a==='calcdel'){dog().saves.splice(i,1);say('Gelöscht. „Rückgängig“ holt es zurück.')}if(a==='setdel'){S.sets.splice(i,1);say('Gelöscht. „Rückgängig“ holt es zurück.')}all()});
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
function csvAll(allFoods){
  const out=[['Futterrechner Gesamtdaten','Version 1',stamp(),prof().name]],sec=(n,h,rows)=>{out.push([],['['+n+']'],h,...rows)};
  sec('Hunde',['Hund-Nr','Geöffnet','Name','Geburtsdatum',...Object.values(DNUM),...Object.values(SELF)],S.dogs.map((d,i)=>[i+1,i===S.cur?'ja':'',d.name,d.birth,...Object.keys(DNUM).map(k=>num(d[k])),...Object.keys(SELF).map(k=>optT('d-'+k,d[k]))]));
  sec('Rationen',['Hund-Nr','Hund','Zutat-ID','Zutat','Gramm am Tag'],S.dogs.flatMap((d,i)=>d.rows.map(x=>[i+1,d.name,x.id,find(x.id)?.n,num(x.g)])));
  sec('Tagebuch',['Hund-Nr','Hund','Datum','Mahlzeit','Zutat-ID','Zutat','Gramm','Notiz zum Tag'],S.dogs.flatMap((d,i)=>Object.keys(d.diary).sort().flatMap(k=>{const t=dayOf(d,k);return[...t.e.map(x=>[i+1,d.name,k,MEAL[x.m]||MEAL[1],x.id,find(x.id)?.n||x.n,num(x.g),'']),...(t.note?[[i+1,d.name,k,'','','',null,t.note]]:[])]})));
  const fr=(id,nr,f,o)=>[id,nr,f.brand,f.name,FM[f.mode]||FM.an,num(f.en),f.enu==='kj'?'kJ':f.enu==='kcal'?'kcal':'',...COMP.flatMap(([k])=>[num(f[k]),f.u?.[k]||'%']),o&&Math.abs(o.nfe-Math.max(0,calcFeed(f).e.nfe))>1e-4?o.nfe:null,num(f.price),num(f.pack),f.note];
  sec('Futter',['Futter-ID','Im Formular von Hund-Nr','Marke','Name','Energieangabe','Energie je 100 g','Energie Einheit',...COMP.flatMap(([,l])=>[l,'Einheit '+l]),'Kohlenhydrate, g (leer = berechnet)','Preis, €','Packung, g','Inhaltsstoffe'],[...S.own.filter(o=>o.feed).map(o=>fr(o.id,null,o.feed,o)),...S.dogs.map((d,i)=>fr('',i+1,d.feed))]);
  const F=[...S.own.filter(o=>!o.feed),...(allFoods?FOODS:FOODS.filter(f=>S.mods[f.id]))];
  sec('Nährwerte',['Zutat-ID','Name','Gruppe','Quelle','Geändert',...NV.map(e=>e[1])],F.map(b=>{const f=find(b.id);return[f.id,f.n,f.g,f.s,S.mods[f.id]?'ja':'',...NV.map(([k])=>f[k])]}));
  sec('Berechnungen',['Hund-Nr','Hund','Name','Datum','Bedarf, kcal','Ration, g','Ration, kcal','Daten (nicht ändern)'],S.dogs.flatMap((d,i)=>d.saves.map(o=>[i+1,d.name,o.name,o.date,o.res?.kcal,o.res?.g,o.res?.rk,...chunk(o)])));
  sec('Datensätze',['Name','Datum','Daten (nicht ändern)'],S.sets.map(o=>[o.name,o.date,...chunk(o)]));
  return'\ufeff'+out.map(x=>x.map(cell).join(';')).join('\r\n')+'\r\n';
}
const SECT=/^\[(Hunde|Rationen|Tagebuch|Futter|Nährwerte|Berechnungen|Datensätze)\]$/;
const dateOf=b=>{const m=b.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/),i=m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:b;return/^\d{4}-\d\d-\d\d$/.test(i)?i:''};
function readAll(t){
  const hl=(t.match(/(?:^|\n)"?\[[^\]\n]+\]"?[;,\t]*\r?\n([^\n]*)/)||[])[1]||'',D=[';','\t',','].sort((a,b)=>hl.split(b).length-hl.split(a).length)[0];
  const P={};let c=null;
  for(const r of csv(t,D)){const m=r[0].match(SECT);if(m){c=P[m[1]]={h:null,r:[]};continue}if(!c||!r.some(Boolean))continue;if(!c.h)c.h=r.map(hk);else c.r.push(r.map(unq))}
  const err=[],rows=n=>(P[n]?.r||[]).map(r=>({r,s:l=>{const i=P[n].h.indexOf(hk(l));return i<0?undefined:r[i]??''},n(l){const v=this.s(l);if(v===undefined)return undefined;if(v==='')return null;const x=pn(v);if(isNaN(x)){err.push(`${n}, ${l}: „${v.slice(0,20)}“`);return undefined}return x}}));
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
      if(!x.s('Farbe'))o.farbe=farbe0(o.rasse);
      if(x.s('Geöffnet')==='ja')S.cur=i;
      if(!P.Rationen)o.rows=was?.rows||[];if(!P.Futter&&was)o.feed=was.feed;if(!P.Berechnungen&&was)o.saves=was.saves;if(!P.Tagebuch&&was)o.diary=was.diary;return o});
  }
  const dogAt=x=>{const i=x.n('Hund-Nr')??x.n('Im Formular von Hund-Nr');return P.map?S.dogs[P.map.get(i)]:S.dogs[(i||0)-1]};
  let nF=0,nN=0;
  if(P.Futter){
    S.own=S.own.filter(o=>!o.feed);
    for(const x of rows('Futter')){
      const f={mode:'an',u:{},brand:(x.s('Marke')||'').slice(0,60),name:(x.s('Name')||'').slice(0,80),note:(x.s('Inhaltsstoffe')||'').slice(0,4000)};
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
      if(b){const m={};for(const[k,l]of NV){const v=x.n(l);if(v!==undefined&&!same(v,b[k]??null))m[k]=v}if(Object.keys(m).length){S.mods[id]=m;nN++}continue}
      if(!x.s('Name'))continue;
      const o={id:id&&!S.own.some(q=>q.id===id)?id:uid(),n:x.s('Name').slice(0,120),g:(x.s('Gruppe')||'Eigene Zutat').slice(0,60),s:(x.s('Quelle')||'eigene Angabe').slice(0,30)};for(const[k,l]of NV){const v=x.n(l);if(v!=null)o[k]=v}
      for(const k of['prot','fat','nfe','fib'])o[k]??=0;if(o.a!=null)o.ret??=o.a;S.own.push(o);nN++}
  }
  let lost=0;
  if(P.Rationen){if(!P.Hunde)S.dogs.forEach(d=>d.rows=[]);for(const x of rows('Rationen')){const d=dogAt(x),nm=low(x.s('Zutat')||'');let id=fixId(x.s('Zutat-ID'));if(!raw(id))id=[...S.own,...FOODS].find(f=>low(f.n)===nm)?.id;const g=x.n('Gramm am Tag');if(!d||!id){lost++;continue}if(!d.rows.some(r=>r.id===id))d.rows.push({id,g:g??0})}}
  if(P.Tagebuch){if(!P.Hunde)S.dogs.forEach(d=>d.diary={});for(const x of rows('Tagebuch')){const d=dogAt(x),k=dateOf(x.s('Datum')||'');if(!d||!k){lost++;continue}const t=d.diary[k]??={e:[],note:''},no=x.s('Notiz zum Tag');if(no)t.note=no.slice(0,2000);let id=fixId(x.s('Zutat-ID'));const nm=x.s('Zutat')||'';if(!id&&!nm)continue;if(!raw(id))id=[...S.own,...FOODS].find(f=>low(f.n)===low(nm))?.id||id;if(!id){lost++;continue}t.e.push({id,n:nm.slice(0,140),g:x.n('Gramm')??0,m:Math.max(1,MEAL.indexOf(x.s('Mahlzeit')))})}}
  const js=(x,i)=>{try{return unchunk(x.r.slice(i))}catch{lost++;return null}};
  if(P.Berechnungen){if(!P.Hunde)S.dogs.forEach(d=>d.saves=[]);const i=P.Berechnungen.h.findIndex(q=>q.startsWith('daten'));for(const x of rows('Berechnungen')){const o=js(x,i),d=dogAt(x);if(o?.dog&&d)d.saves.push({id:uid(),name:String(x.s('Name')||o.name).slice(0,60),date:String(o.date||''),dog:o.dog,foods:(o.foods||[]).map(pick),res:o.res?.nut?o.res:null})}}
  if(P['Datensätze']){S.sets=[];const i=P['Datensätze'].h.findIndex(q=>q.startsWith('daten'));for(const x of rows('Datensätze')){const o=js(x,i);if(o)S.sets.push({id:uid(),name:String(x.s('Name')||o.name).slice(0,60),date:String(o.date||''),mods:cleanMods(o.mods),own:(o.own||[]).map(pick)})}}
  norm(S);
  return`Geladen: ${[P.Hunde&&'Hunde: '+S.dogs.length,P.Futter&&'Futter: '+nF,P['Nährwerte']&&'geänderte oder eigene Zutaten: '+nN,...['Rationen','Tagebuch','Berechnungen','Datensätze'].filter(n=>P[n])].filter(Boolean).join(', ')}.${lost?` ${lost} Einträge ließen sich nicht zuordnen.`:''}${err.length?` ${err.length} Felder waren nicht lesbar, zum Beispiel ${err.slice(0,3).join('; ')}.`:''} „Rückgängig“ stellt den vorherigen Stand wieder her.`;
}
$('csvall').addEventListener('click',async()=>{if(await toFile(dated('Futterrechner_'+fn(prof().name))+'.csv',csvAll($('csvfull').checked))){prof().exp=stamp();saveP();expOut()}});
const CSV=['Marke','Name',...MACRO.map(m=>m[1]+', %'),'kcal je 100 g',...MICRO.map(([k,l])=>l+', '+OLDU(k)),'Preis, €','Packung, g','Inhaltsstoffe'],CK=['brand','name',...MACRO.map(m=>m[0]),'en',...MICRO.map(m=>m[0]),'price','pack','note'];
function csv(t,D=';'){const R=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===D||x==='\n'){R[R.length-1].push(c.trim());c='';if(x==='\n')R.push([])}else if(x!=='\r')c+=x}R[R.length-1].push(c.trim());return R}
$('csvtpl').addEventListener('click',()=>toFile('Futtermittel_Vorlage.csv','\ufeff'+CSV.join(';')+'\n'));
function importText(t){
  t=t.replace(/^\ufeff/,'').trim();if(!t)throw 0;
  if(/(^|\n)"?\[(Hunde|Rationen|Tagebuch|Futter|Nährwerte|Berechnungen|Datensätze)\]/.test(t))return readAll(t);
  if(t[0]!=='{'){
    const[h,...R]=csv(t),ix=CSV.map(c=>h.findIndex(x=>hk(x)===hk(c)));if(ix[1]<0)throw 0;
    let n=0,bad=0;for(const r of R){if(!r[ix[1]])continue;const f={mode:'an'};CK.forEach((k,i)=>{const v=ix[i]<0?'':r[ix[i]]||'';if(['brand','name','note'].includes(k))f[k]=v.slice(0,k==='note'?4000:80);else if(v!==''&&isFinite(v.replace(',','.')))f[k]=+v.replace(',','.')});if(f.en)f.mode='kcal';const F=mig(f),{e}=calcFeed(F);if(!(e.kcal>0)||over(f,e)){bad++;continue}putOwn(F);n++}
    return`${n} Futtermittel geladen.${bad?` ${bad} Zeilen übersprungen, weil die Angaben nicht stimmen können.`:''}`}
  const j=JSON.parse(t),o=j.daten;if(j.format!=='futterrechner'||!o)throw 0;
  if(j.typ==='alles'){if(!valid(o))throw 0;o.own=o.own.map(pick);o.mods=cleanMods(o.mods);S=norm(o);S.cur=Math.min(+S.cur||0,S.dogs.length-1);return'Sicherung geladen.'}
  if(j.typ==='zutaten'){const x={id:uid(),name:String(o.name||'Datensatz').slice(0,60),date:String(o.date||stamp()),mods:cleanMods(o.mods),own:(o.own||[]).map(pick)};S.sets.unshift(x);loadSet(x);return}
  if(j.typ==='berechnung'&&o.dog){const x={id:uid(),name:String(o.name||'Berechnung').slice(0,60),date:String(o.date||stamp()),dog:o.dog,foods:(o.foods||[]).map(pick),res:o.res?.nut?o.res:null};let i=S.dogs.findIndex(d=>d.name===o.dog.name);if(i<0){S.dogs.push({...dog0(),name:String(o.dog.name||'Hund')});i=S.dogs.length-1}S.cur=i;dog().saves.unshift(x);loadCalc(x);return}
  throw 0}
function tryImport(t){const b=JSON.stringify(S);mark();try{const m=importText(t);all();if(m)say(m)}catch(e){if(e)console.error(e);S=JSON.parse(b);past.pop();all();say('Diese Datei passt nicht. Erwartet wird eine CSV aus diesem Rechner oder die Futtermittelvorlage.');$('msg').scrollIntoView({block:'center'});return false}$('msg').scrollIntoView({block:'center'});return true}
const readFile=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1252').decode(b)}}; // Excel speichert oft als ANSI
$('file').addEventListener('change',async e=>{const f=e.target.files[0];if(f)tryImport(await readFile(f));e.target.value=''});
/* ---- Datensätze ---- */
function profOut(){$('prof').innerHTML=PR.list.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');$('prof').value=PR.cur;if(document.activeElement!==$('profname'))$('profname').value=prof().name;$('profdel').disabled=PR.list.length<2;$('profdel').textContent='Datensatz löschen';sure=false;oldOut();expOut()}
function expOut(){const x=prof().exp;$('expinfo').textContent=x?`Letzter Export: ${x.slice(0,10).split('-').reverse().join('.')} um ${x.slice(11)} Uhr.`:'Noch nicht exportiert.'}
let sure=false;
async function openProf(id,fresh){await keep();PR.cur=id;saveP();let s=fresh;if(!s)try{s=JSON.parse(localStorage.getItem(keyOf(id)))}catch{}S=norm(valid(s)?s:empty());past=[];picked=null;all();profOut()}
const empty=()=>({cur:0,own:[],mods:{},sets:[],dogs:[{...dog0(),name:'Mein Hund'}]});
async function newProf(name){const id=uid();PR.list.push({id,name:String(name).slice(0,40)||'Neuer Datensatz'});await openProf(id,empty())}
$('prof').addEventListener('change',async e=>{await openProf(e.target.value);say(`„${prof().name}“ ist geöffnet.`)});
$('profname').addEventListener('input',e=>{prof().name=e.target.value.trim()||'Ohne Namen';saveP();$('prof').selectedOptions[0].textContent=prof().name});
$('profnew').addEventListener('click',async()=>{let n=PR.list.length+1;while(PR.list.some(x=>x.name==='Datensatz '+n))n++;await newProf('Datensatz '+n);say('Neuer, leerer Datensatz angelegt. Gib ihm einen Namen und trage im Reiter „Hund“ deinen Hund ein.');$('profname').focus();$('profname').select()});
$('profdel').addEventListener('click',async()=>{if(PR.list.length<2)return;if(!sure){sure=true;$('profdel').textContent='Wirklich endgültig löschen?';return}
  const id=PR.cur,n=prof().name;PR.list=PR.list.filter(x=>x.id!==id);dirty=false;await openProf(PR.list[0].id);try{localStorage.removeItem(keyOf(id));for(const k of await DB.keys())if(k.startsWith(id+'|'))await DB.del(k)}catch{}say(`„${n}“ wurde gelöscht. Geöffnet ist jetzt „${prof().name}“.`)});
$('filenew').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const t=await readFile(f),back=PR.cur,l=t.replace(/^\ufeff/,'').split(/\r?\n/)[0];let nm='';try{const c=csv(l,l.includes(';')?';':l.includes('\t')?'\t':',')[0];if(/^Futterrechner Gesamtdaten/.test(c[0]))nm=unq(c[3]||'')}catch{}
  await newProf(nm||f.name.replace(/\.[^.]+$/,''));if(!tryImport(t)){const id=PR.cur,m=$('msg').textContent;PR.list=PR.list.filter(x=>x.id!==id);dirty=false;await openProf(back);try{localStorage.removeItem(keyOf(id))}catch{}say(m)}else past=[]});
$('old').addEventListener('click',async e=>{const k=e.target.dataset.old;if(!k)return;try{const v=await DB.get(k),s=JSON.parse(v.d);if(!valid(s))throw 0;mark();S=norm(s);all();say(`Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wiederhergestellt. „Rückgängig“ holt den vorigen zurück.`)}catch{say('Dieser Stand ließ sich nicht öffnen.')}});
// Zweites Fenster derselben App: Änderungen übernehmen statt überschreiben
addEventListener('storage',e=>{if(e.key!==keyOf(PR.cur)||!e.newValue)return;try{const s=JSON.parse(e.newValue);if(valid(s)&&e.newValue!==JSON.stringify(S)){S=norm(s);past=[];all()}}catch{}});
/* ---- Start ---- */
async function boot(d){let s=d?.S,back='';if(!valid(s))try{s=JSON.parse(localStorage.getItem(keyOf(PR.cur)))}catch{}
  const have=valid(s);S=norm(have?s:start());all();profOut();window.rechnerBereit=true;
  // Hauptspeicher leer, aber ein Tagesstand vorhanden: automatisch zurückholen
  if(!have){clearTimeout(timer);dirty=false;try{const k=(await DB.keys()).filter(x=>x.startsWith(PR.cur+'|')).sort().pop();if(k){const v=JSON.parse((await DB.get(k)).d);if(valid(v)){S=norm(v);past=[];all();profOut();say(`Der letzte gesicherte Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wurde wiederhergestellt.`)}}}catch{}}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(boot):boot(hot?.data);
window.claude?.use?.('downloads').then(x=>dl=x,()=>{});
