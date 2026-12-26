/* Eingaben zu Hund, Ration und Futtermitteln */
/* ---- Eingaben ---- */
DF.forEach(k=>$('d-'+k).addEventListener('input',e=>{dog()[k]=e.target.value;if(k==='rasse'&&e.target.value!=='andere'&&dog().farbe==='gemalt')$('d-farbe').value=dog().farbe='schwarz';if(k==='name')$('dogsel').options[S.cur].textContent=e.target.value||'Ohne Namen';out();save()}));
FF.forEach(k=>$('f-'+k).addEventListener('input',e=>{const f=dog().feed;f[k]=e.target.value;if(k==='en')f.enu=f.mode;out();save()}));
$('f-h2o').addEventListener('change',()=>{const f=dog().feed;if(num(f.h2o)!=null)return;wet(f);$('f-h2o').value=f.h2o;$('u-h2o').value='%';out();save()});
const conv=x=>+x.toPrecision(6);
$('f-mode').addEventListener('change',e=>{const f=dog().feed,to=e.target.value,v=num(f.en);f.mode=to;if(to!=='an'){if(v!=null&&f.enu&&f.enu!==to)f.en=conv(to==='kj'?v*KJ:v/KJ);f.enu=to;$('f-en').value=f.en??''}out();save()});
COMP.forEach(([k])=>$('u-'+k).addEventListener('change',e=>{const f=dog().feed,v=num(f[k]),o=f.u[k]||'%',to=e.target.value;if(v!=null)$('f-'+k).value=f[k]=conv(v*uG(o,k)/uG(to,k));f.u[k]=to;out();save()}));
$('rows').addEventListener('input',e=>{const i=e.target.dataset.i;if(i!=null){dog().rows[i].g=e.target.value;out();save()}});
$('rows').addEventListener('click',e=>{const i=e.target.dataset.x;if(i!=null){const n=find(dog().rows[i].id)?.n;mark();dog().rows.splice(i,1);all();say(n+' entfernt.',true);const B=$('rows').querySelectorAll('[data-x]');fokus(B[Math.min(i,B.length-1)]||$('hinzu'))}});
document.addEventListener('click',e=>{const i=e.target.dataset?.e;if(i)edit(i)});
// Rückfrage vor dem Löschen
function frage(t,p,ja,fn){$('frage').innerHTML=`<h2 id="fraget">${esc(t)}</h2><p>${esc(p)}</p><div class="btns"><button data-ja>${ja}</button><button class="alt" data-nein>Abbrechen</button></div>`;
  $('frage').onclick=e=>{const d=e.target.dataset;if('ja'in d||'nein'in d)$('frage').close();if('ja'in d){mark();fn()}};$('frage').showModal();$('frage').querySelector('[data-nein]').focus()}
const act=(id,fn)=>$(id).addEventListener('click',()=>{mark();fn();all()});
$('dogsel').addEventListener('change',e=>{$('fmsg').textContent='';S.cur=+e.target.value;say('');all()});
act('newdog',()=>{S.dogs.push(dog0());S.cur=S.dogs.length-1});
$('deldog').addEventListener('click',()=>{const n=dog().name||'Ohne Namen';frage(`${n} löschen?`,'Hundedaten, Ration, Tagesplan und gespeicherte Rationen dieses Hundes werden gelöscht.','Hund löschen',()=>{S.dogs.splice(S.cur,1);S.cur=0;all();say(n+' gelöscht.',true);fokus($('dogsel'))})});
act('clear',()=>{dog().rows=[];say('Ration geleert.',true);fokus($('hinzu'))});
act('scale',()=>{const k=sumRecipe(dog().rows,find).t.kcal;if(k&&need)dog().rows.forEach(r=>r.g=+(r.g*need.kcal/k).toFixed(1));say('Mengen angepasst.',true)});
$('undo').addEventListener('click',()=>{$('fmsg').textContent='';if(past.length){S=JSON.parse(past.pop());all();say('Rückgängig gemacht.')}});
$('msgundo').addEventListener('click',()=>{$('undo').click();fokus($('msgzu'))});$('msgzu').addEventListener('click',()=>say(''));
act('feedadd',()=>{const o=putOwn(dog().feed);if(!dog().rows.some(r=>r.id===o.id))dog().rows.push({id:o.id,g:100});$('addmsg').textContent=o.n+' steht in der Ration.';say(o.n+' steht in der Ration.',true)});
$('feeddel').addEventListener('click',()=>{const o=feedAlt(dog().feed);if(!o)return;const D=S.dogs.filter(d=>d.rows.some(r=>r.id===o.id)||planSum(d.plan).has(o.id)).map(d=>d.name||'Ohne Namen');
  frage(`„${o.n}“ löschen?`,`Das gespeicherte Futtermittel wird gelöscht und das Formular geleert.${D.length?` Es wird auch aus Ration und Tagesplan entfernt bei: ${D.join(', ')}.`:''} Gespeicherte Rationen behalten es.`,'Futtermittel löschen',()=>{ownWeg(o.id);dog().feed=feed0();$('fmsg').textContent='';all();say(`„${o.n}“ gelöscht.`,true);fokus($('feednew'))})});
// Von „Neu von der Packung“ geht es nach dem Hinzufügen zurück zur Ration
$('feedadd').addEventListener('click',()=>{if(vonRation){vonRation=false;location.hash='ration'}});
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
  $(H).innerHTML=N.map(but).join('')+(M.length?p(`<b>Aus passenden Kategorien (${K.length})</b>`)+M.map(but).join(''):'')+(mehr>0?p(mehr+' weitere. Suche genauer eingrenzen.'):'')+(N.length+M.length?'':p(blsOnly?'Kein passender BLS-Eintrag.':'Nichts gefunden. Lege die Zutat selbst an oder nutze „Neu von der Packung“.'))+(zu?p(`${nf(zu)} Treffer sind ausgeblendet. Setze das Häkchen oben, um sie zu sehen.`):'');$('hitn').textContent=`${r.length+K.length} Treffer`;
}
const search=()=>{searchIn('q','hits','allg');searchIn('fq','fhits','fallg',true)};
for(const[i,h,a,b]of[['q','hits','allg'],['fq','fhits','fallg',true]]){pfeile(i,h,true);$(i).addEventListener('input',()=>searchIn(i,h,a,b));$(a).addEventListener('change',()=>searchIn(i,h,a,b))}
/* Futtermittel aus einem BLS-Eintrag vorbefüllen. Marke, Name, Preis und Notiz bleiben nur, wenn das Formular noch keine Werte hat */
const blank=f=>num(f.en)==null&&COMP.every(([k])=>k==='h2o'||num(f[k])==null);
function feedFrom(b,old){
  const f={mode:'kcal',enu:'kcal',en:conv(+foodKcal(b).toFixed(1)),u:{}},gap=[];
  if(blank(old))for(const k of['brand','name','price','pack','note','cat'])if(old[k])f[k]=old[k];
  if(!f.name)f.name=b.n.slice(0,80);if(!f.cat)f.cat=b.g;
  f.note=[f.note,`Werte vorbefüllt aus BLS 4.0${b.q?b.q.slice(3):''}: ${b.n} (${b.id})${S.mods[b.id]?', mit eigenen Änderungen':''}`].filter(Boolean).join('\n').slice(0,4000);
  for(const[k,l]of COMP){const u=OLDU(k),v=b[k];if(u!=='%')f.u[k]=u;if(v==null)gap.push(l);else f[k]=conv(v*iG(k)/uG(u,k))}wet(f);
  return{f,gap}}
$('fhits').addEventListener('click',e=>{const id=e.target.closest('[data-a]')?.dataset.a,b=id&&find(id);if(!b)return;mark();const{f,gap}=feedFrom(b,dog().feed);dog().feed=f;$('fq').value='';$('fhits').innerHTML='';all();
  $('fmsg').textContent=`Felder aus „${b.n}“ übernommen. Du kannst alles anpassen und dann speichern.${bad(b)?` Achtung: ${bad(b)}.`:''}${gap.length?` Ohne Daten im BLS: ${gap.join(', ')}. Leere Felder zählen als 0${gap.some(l=>AMI.some(a=>a[1]===l))?', leere Aminosäuren als unbekannt':''}${gap.includes('Feuchte')?', Feuchte steht auf 10 %':''}.`:''} „Rückgängig“ holt die vorherigen Angaben zurück.`;fokus($('fmsg'))});
$('feednew').addEventListener('click',()=>{mark();dog().feed=feed0();all();$('fmsg').textContent='Leeres Formular. „Rückgängig“ holt die vorherigen Angaben zurück.';$('f-brand').focus()});
/* ---- Zutat oder Fertigfutter hinzufügen ---- */
let vonRation=false;
const hinzu=(auf,f)=>{$('hinzubox').hidden=!auf;$('hinzu').setAttribute('aria-expanded',auf);if(auf){rprod();if(f)$('q').focus()}};
function rprod(){const P=S.own.filter(o=>o.feed).sort((a,b)=>abc(a.n,b.n));$('rprod').innerHTML=P.map(f=>`<button type="button" data-a="${esc(f.id)}">${esc(f.n)}<br><small>${esc(f.g)}, ${nf(foodKcal(f))} kcal je 100 g</small></button>`).join('')||'<p class="sub">Noch keine. „Neu von der Packung“ legt eines an.</p>'}
$('hinzu').addEventListener('click',()=>hinzu($('hinzubox').hidden,true));
$('neupack').addEventListener('click',()=>{hinzu(false);vonRation=true;location.hash='futtermittel';tab('futtermittel');$('feednew').click()});
$('hinzubox').addEventListener('click',e=>{const id=e.target.closest('[data-a]')?.dataset.a,f=id&&find(id);if(!f)return;const R=dog().rows;
  if(R.some(r=>r.id===id)){$('addmsg').textContent=f.n+' ist schon in der Ration.';return}
  mark();R.push({id,g:/^[QR]/.test(id)&&f.s==='BLS'||['Öle und Zusätze',GR.Q].includes(f.g)?1:f.feed?100:50});$('q').value='';$('hits').innerHTML='';hinzu(false);$('addmsg').textContent=f.n+' hinzugefügt.';all();$('hitn').textContent='';const i=$('r'+(R.length-1));i?.focus();i?.select()});
/* ---- Zutatenwerte ändern ---- */
let edId;
const HEAD={kcal:'Energie und Makronährstoffe',arg:'Aminosäuren',ca:'Mineralstoffe',fe:'Spurenelemente',a:'Vitamine',n3:'Fettsäuren'};
function edit(id){
  const b=raw(id);if(!b)return;edId=id;mark();const own=!BASE.has(id),f=find(id),m=S.mods[id]||{};
  $('ed').innerHTML=`<h2 id="edt">${esc(f.n)}</h2><p class="sub">Werte je 100 g. ${own?'Eigene Zutat.':'Quelle: '+esc(b.q||b.s)+'. '+(b.erg?`${b.erg.map(k=>EDIT.find(x=>x[0]===k)[1].split(',')[0]).join(', ')} ${b.erg.length>1?'fehlen':'fehlt'} im BLS und ${b.erg.length>1?'stammen':'stammt'} aus USDA („${esc(b.von)}“), umgerechnet auf den Proteingehalt. `:b.aq?`Aminosäuren nach „${esc(b.aq)}“, umgerechnet auf den Proteingehalt. `:'')+(b.seq?`Selen fehlt im BLS und stammt aus ${b.seq[0]==='MRI'?'deutschen Messwerten (Max Rubner-Institut)':'USDA'} („${esc(b.seq[1])}“)${b.seq[2]?'':', umgerechnet auf den Proteingehalt'}. `:'')+'Das Original bleibt erhalten.'} Leer heißt „keine Daten“. Leere Energie wird aus Protein, Fett und Kohlenhydraten berechnet.</p><div class="top"><button data-ed="ok">Fertig</button>${own?'<button class="alt" data-ed="del">Zutat löschen</button>':'<button class="alt" data-ed="reset">Originalwerte</button>'}</div>${own?`<label style="margin-bottom:14px">Name<input id="e-n" maxlength="80" value="${esc(f.n)}"></label>${b.feed?`<div style="margin-bottom:14px"><label>Kategorie<input id="e-cat" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ekat" maxlength="60" autocomplete="off" value="${esc(b.feed.cat||'')}" placeholder="${OHNE}"></label><div id="ekat" class="hits kat" role="listbox" aria-label="Kategorien" hidden></div></div>`:''}`:''}<div class="f">${EDIT.map(([k,l])=>`${HEAD[k]?`<h3 style="grid-column:1/-1;margin:14px 0 0">${HEAD[k]}</h3>`:''}<label class="${k in m?'chg':''}">${l}<input id="e-${k}" type="number" min="0" step="any" inputmode="decimal" value="${f[k]??''}"><span class="sub" id="o-${k}" style="font-weight:400">${own?'':'Original: '+(b[k]==null?(k==='kcal'?nf(foodKcal(b))+' berechnet':'keine Daten'):nf(b[k],3))}</span></label>`).join('')}</div>${b.feed?.note?`<h3>Inhaltsstoffe</h3><p style="white-space:pre-wrap">${esc(b.feed.note)}</p>`:''}`;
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
// Eigenen Eintrag löschen, auch aus Rationen und Tagesplänen
function ownWeg(id){S.own=S.own.filter(o=>o.id!==id);delete S.mods[id];S.dogs.forEach(d=>{d.rows=d.rows.filter(r=>r.id!==id);for(const m of d.plan.m)m.z=m.z.filter(z=>z.id!==id);d.plan.w=d.plan.w.filter(z=>z.id!==id);planPutz(d.plan)})}
$('ed').addEventListener('click',e=>{const a=e.target.dataset.ed;if(!a)return;
  if(a==='reset'){delete S.mods[edId];edit(edId);past.pop();return}
  if(a==='del')ownWeg(edId);
  $('ed').close()});
$('ed').addEventListener('close',()=>{const b=raw(edId);if(b?.feed){const t=b.feed.cat;b.feed.cat='';b.feed.cat=katFix(t);b.g=katOf(b.feed)}all();search();fokus([...document.querySelectorAll('[data-e]')].find(x=>x.dataset.e===edId&&x.offsetParent))});
// Neue Kategorie mit vorhandener Schreibweise abgleichen
$('f-cat').addEventListener('change',()=>{const f=dog().feed,k=katFix(f.cat);if(k!==f.cat){f.cat=k;$('f-cat').value=k;save()}});
$('newfood').addEventListener('click',()=>{const o={id:uid(),n:$('q').value.trim()||'Eigene Zutat',g:'Eigene Zutat',s:'eigene Angabe',prot:0,fat:0,nfe:0,fib:0};mark();S.own.push(o);dog().rows.push({id:o.id,g:50});$('q').value='';$('hits').innerHTML='';hinzu(false);edit(o.id)});
