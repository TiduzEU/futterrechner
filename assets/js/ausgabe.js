/* Ergebnisse, Nährstoffliste, Diagramme und Tabellen */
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
function tips(k,gap){const seen=new Set;return[...tipListe().map(f=>S.mods[f.id]?find(f.id):f),...S.own].filter(f=>val(f,k)>0&&gap/val(f,k)<=(/salz/i.test(f.n)?.01:3)).sort((p,q)=>val(q,k)-val(p,k)).filter(f=>{const w=f.n.split(/[ ,/]/)[0];return!seen.has(w)&&seen.add(w)}).slice(0,5).map(f=>`${esc(f.n)} ${sm(gap/val(f,k)*100)} g`)}
// Rechnet einmal und zeichnet nur den offenen Reiter. Die anderen folgen, wenn man sie öffnet.
function out(){const d=dog();need=dogNeed(d);sum=sumRecipe(d.rows,find);ZEIG[aktiv](d)}
const ergebnis=()=>{if(!need)return null;const t=sum.t,nut={},{e}=calcFeed(dog().feed);for(const[k]of NUT){const r=rate(k,t,sum.miss,need);nut[k]=[r.v,need.need[k],r.st]}return{kcal:need.kcal,g:t.g,rk:t.kcal,cap:t.p?(t.ca||0)/t.p:0,feedg:e.kcal>0?need.kcal/e.kcal*100:0,nut}};
const leere=(...L)=>L.forEach(i=>$(i).textContent='');
// Rechenweg zum Energiebedarf mit Einheiten. Rechnet nichts neu, sondern zerlegt need.kcal
function rechenweg(d){
  const P=need.parts,G=P.filter(p=>!p[2]),f=G.reduce((s,p)=>s+p[1],0),J='\u00a0kcal',K=J+' am Tag',kg=v=>nf(v,2)+'\u00a0kg',je=' je kg Stoffwechselgewicht',vz=v=>(v<0?'−':'+')+nf(Math.abs(v),2),mal=`${nf(f,2)+J+je} × ${kg(need.sg)} = ${nf(f*need.sg)+K}`,welpe=['early','late'].includes(need.stage);
  const Z=G.length>1?[...G.map(([t,v],i)=>[t,(i?vz(v):nf(v,2))+J+je]),['Zusammen',mal]]:[[G[0][0],mal]];let s=f*need.sg;
  for(const[t,v,b]of P)if(b){const q=b==='%'?s*v/100:v*d.w;Z.push([t,b==='%'?`+${nf(v)}\u00a0% = +${nf(q)+K}`:`${vz(v)+J} je kg Körpergewicht × ${kg(+d.w)} = +${nf(q)+K}`]);s+=q}
  if(P.length>G.length)Z.push(['Energiebedarf',nf(need.kcal)+K]);
  $('rechnung').hidden=false;$('parts').innerHTML=Z.map(([t,v])=>`<li><span>${esc(t)}</span><b>${v}</b></li>`).join('');
  $('sginfo').textContent=`Stoffwechselgewicht: Idealgewicht hoch 0,75, bei Welpen aktuelles Gewicht. Hier: ${kg(+(welpe?d.w:d.ideal))} hoch 0,75 = ${kg(need.sg)}. Alle Zahlen sind gerundet.`}
const ZEIG={
hund(d){
  dog3(d);document.querySelectorAll('.lak').forEach(e=>e.hidden=d.status!=='lakt');draw();
  if(!need){$('kcal').textContent='–';$('kj').textContent='Bitte Geburtsdatum und beide Gewichte prüfen.';$('rechnung').hidden=true;return leere('cmp','parts','sginfo','dognote')}
  $('ideall').textContent=['early','late'].includes(need.stage)?'Erwartetes Endgewicht, kg':'Idealgewicht, kg';
  $('kcal').textContent=nf(need.kcal);
  const y=Math.floor(need.age/365.25);$('kj').textContent=`${nf(need.kcal*KJ)} kJ. Alter: ${y>=1?y+(y===1?' Jahr':' Jahre'):Math.floor(need.age/7)+' Wochen'}.`;
  $('nrcl').hidden=d.en!=='nrc'||need.stage!=='adult';
  const o=dogNeed({...d,en:d.en==='nrc'?'orig':'nrc'}),p=(o.kcal/need.kcal-1)*100;$('cmp').textContent=Math.abs(p)<.5?'':`Zum Vergleich ${d.en==='nrc'?'mit Einzelfaktoren':'nach NRC 2006'}: ${nf(o.kcal)} kcal, ${p>0?'+':'−'}${nf(Math.abs(p))} %`;
  rechenweg(d);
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
  $('feedadd').disabled=!(okf||wer)||over(f,e);B.disabled=$('feedadd').disabled||gleich;B.classList.toggle('da',gleich);$('feeddel').disabled=!alt;B.innerHTML=gleich?ic('ok')+'Gespeichert':alt?'Änderungen speichern':'Futtermittel speichern'},
ration(d){
  const w=d.rows.map(r=>find(r.id)).filter(Boolean).map(f=>bad(f)&&`${f.n}: ${bad(f)}.`).filter(Boolean),t=sum.t;$('warn').textContent=w.join(' ');$('warn').hidden=!w.length;
  d.rows.forEach((r,i)=>{const c=$('rk'+i),f=find(r.id);if(c&&f)c.textContent=nf(foodKcal(f)*(+r.g||0)/100)+' kcal'});
  $('scale').disabled=!need||!t.kcal;$('clear').disabled=!d.rows.length;if(!$('hinzubox').hidden)rprod();
  if(!need){TEILE.clear();leere('comp','rtab','atab','fig','pql','pq','cov','covhint','ohne','kurz','est');$('epct').textContent='–';$('ebar').hidden=true;$('kf').textContent='Für die Auswertung fehlen Geburtsdatum oder Gewicht im Reiter „Hund“.';return}
  const p=t.kcal/need.kcal*100,st=p>110?'over':p>=95?'ok':p>=80?'near':'low';
  $('epct').textContent=nf(p)+' %';$('est').textContent='des Bedarfs'+(t.g?', '+L[st]:'');$('ebar').hidden=false;$('ebar').className='bar '+st;$('ebar').firstChild.style.width=Math.min(100,p/2)+'%';
  $('kf').textContent=`${nf(t.g)} g am Tag, ${nf(t.g*7/1000,1)} kg in der Woche. ${nf(t.kcal)} von ${nf(need.kcal)} kcal.`;
  charts(d,sum)},
tagesplan(){planOut()},
mehr(d){ZEIG.futtermittel(d);$('calch').textContent='Gespeicherte Rationen von '+(d.name||'diesem Hund')}};
// Tabelle mit Spalten- und Zeilenköpfen. Zeilen als Liste oder {k: Klasse, z: Liste}
const tafel=(n,K,Z)=>`<table aria-label="${n}"><thead><tr>${K.map(k=>`<th scope="col">${k}</th>`).join('')}</tr></thead><tbody>${Z.map(x=>{const[a,...b]=x.z||x;return`<tr${x.k?` class="${x.k}"`:''}><th scope="row">${a}</th>${b.map(v=>`<td>${v??''}</td>`).join('')}</tr>`}).join('')}</tbody></table>`;
/* ---- Diagramme ---- */
// Feste Farbe je Gruppe, unabhängig von der Reihenfolge
const CAT=['Fleisch','Innereien, Wild, Geflügel','Fisch','Ei und Milch','Gemüse und Obst','Kohlenhydrate','Öle und Zusätze','Eigene Futtermittel'];
const catOf=f=>{if(f.s==='BLS'){const l=f.id[0];return'UW'.includes(l)?0:l==='V'?1:l==='T'?2:'ME'.includes(l)?3:'GF'.includes(l)?4:'CKHBDXYS'.includes(l)?5:6}const i=['Fleisch','Innereien','Fisch','Ei und Milch','Gemüse und Obst','Kohlenhydrate','Öle und Zusätze'].indexOf(f.g);if(i>=0)return i;const l=Object.keys(GR).find(l=>GR[l]===f.g);return l?catOf({s:'BLS',id:l}):7};
const p0=v=>v>0&&v<1?'<1\u00a0%':nf(v)+'\u00a0%';
let PQ=[];
// Die Aufklapper unter „Auswertung“ werden erst gefüllt, wenn sie offen sind. Das spart Arbeit bei jeder Eingabe
const TEILE=new Map,teil=(id,fn)=>{TEILE.set(id,fn);if($(id).closest('details').open)fn()};
$('auswertung').addEventListener('toggle',e=>{for(const[id,fn]of TEILE)if(e.target===$(id).closest('details')&&e.target.open)fn()},true);
function pie(D){const tot=D.reduce((a,x)=>a+x[1],0),C=2*Math.PI*40;let o=0;if(!tot)return'<p class="sub">Keine Daten.</p>';
  return`<div class="pie"><svg viewBox="0 0 100 100" aria-hidden="true">${D.map(([n,v,c])=>{const L=v/tot*C,gap=D.length>1?Math.min(1.6,L*.4):0,s=`<circle cx="50" cy="50" r="40" fill="none" stroke="var(--s${c})" stroke-width="13" stroke-dasharray="${L-gap} ${C-L+gap}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"><title>${esc(n)}: ${p0(v/tot*100)}</title></circle>`;o+=L;return s}).join('')}</svg><ul class="lg">${D.map(([n,v,c])=>`<li><i style="background:var(--s${c})"></i>${esc(n)}<b>${p0(v/tot*100)}</b></li>`).join('')}</ul></div>`}
let infoZu=()=>'';
// Ansicht der Nährstoffliste. zu: zugeklappte Gruppen, gilt bis zum Schließen der App
const STATUS=['over','low','near','part','none','ok','info'],zu=new Set;let nachStatus=false;
function charts(d,s){
  const F=d.rows.map(r=>({f:find(r.id),g:+r.g||0})).filter(x=>x.f&&x.g>0),t=s.t,N=NN[d.norm]||NN.fediaf;
  // Zusammensetzung
  teil('comp',()=>{
  const G=CAT.map((n,i)=>[n,F.filter(x=>catOf(x.f)===i).reduce((a,x)=>a+x.g,0),i+1]).filter(x=>x[1]>0),pos=D=>D.filter(x=>x[1]>0);
  $('comp').innerHTML=F.length?`<div class="cg">${[['Gewicht der Zutaten',G],['Makronährstoffe, ohne Wasser',pos([['Protein',t.prot,1],['Fett',t.fat,2],['Kohlenhydrate',t.nfe,3],['Faser',t.fib,4],['Asche',t.ash,5]])],['Woher die Energie kommt',pos([['Protein',4*(t.prot||0),1],['Fett',9*(t.fat||0),2],['Kohlenhydrate',4*(t.nfe||0),3]])]].map(([n,D])=>`<div><h3 class="kl">${n}</h3>${pie(D)}</div>`).join('')}</div>`:'<p class="sub">Noch keine Zutaten.</p>'});
  teil('rtab',()=>{
  const mk=['prot','fat','nfe','fib','ash'],n1=v=>v==null?'–':nf(v,1);
  $('rtab').innerHTML=tafel('Zutaten der Ration',['Zutat','g/Tag','g/Woche','kcal','Protein','Fett','KH','Faser','Asche'],[...F.map(({f,g})=>[esc(f.n),nf(g,1),nf(g*7),nf(foodKcal(f)*g/100),...mk.map(k=>f[k]==null?'–':n1(f[k]*g/100))]),{k:'fett',z:['Summe',nf(t.g),nf(t.g*7),nf(t.kcal),...mk.map(k=>n1(t[k]||0))]},['Bedarf','','',nf(need.kcal),n1(need.need.prot),n1(need.need.fat),'','',''],['Abweichung','','',nf(t.kcal-need.kcal),n1((t.prot||0)-need.need.prot),n1((t.fat||0)-need.need.fat),'','','']])});
  // Nährstoffdeckung
  const I=NUT.map(([k,n,u])=>{return{k,n,u,need:need.need[k],...rate(k,t,s.miss,need)}});
  const lueck=x=>x.st==='part'||x.st==='none';
  const info=x=>{
    let o=x.need?`${sm(x.v)} von ${sm(x.need)} ${x.u} am Tag. `:`${sm(x.v)} ${x.u} am Tag. ${N} nennt für diese Lebensphase keinen Bedarf. `;
    if(x.part&&t.g)o+=`Keine Daten bei: ${s.miss[x.k].map(esc).join(', ')}. ${lueck(x)?'Deshalb steht nicht fest, ob der Bedarf gedeckt ist. ':''}`;
    if(x.k==='se'){const us=F.filter(({f,g})=>f.se*g/100>.05*x.need&&!S.mods[f.id]?.se&&(f.seq?f.seq[0]==='SR':f.s==='USDA')).map(({f})=>esc(f.n));if(us.length)o+=`US-Werte bei: ${us.join(', ')}. In Europa liegt der Selengehalt oft niedriger. `}
    if(x.st==='over')o+=`Die Obergrenze nach ${N} ist überschritten. `;
    const gap=x.need-x.v;if(gap>0&&x.st!=='ok'&&x.st!=='over'){const c=tips(x.k,gap);if(lueck(x))o+=c.length?'Soll der Rest sicher aus bekannten Werten kommen, reichen rechnerisch: '+c.join(', ')+'.':'';else o+=c.length?'Die Lücke schließen rechnerisch: '+c.join(', ')+'. Danach alle anderen Werte prüfen.':'Keine der Zutaten schließt diese Lücke sinnvoll.'}
    const base=x.need||x.v,B=F.map(({f,g})=>[f.n,(val(f,x.k)||0)*g/100]).filter(b=>b[1]>0).sort((a,b)=>b[1]-a[1]),mx=B[0]?.[1];
    return`<p>${o}</p>${B.length?`<div class="ct"><p class="sub">Beitrag der Zutaten in % ${x.need?'des Bedarfs':'der Menge'}</p>${B.slice(0,8).map(([n,v])=>`<div><span>${esc(n)}</span><u style="width:${v/mx*100}%"></u><b>${p0(v/base*100)}</b></div>`).join('')}</div>`:''}`};
  infoZu=k=>info(I.find(x=>x.k===k));
  const open=new Set([...document.querySelectorAll('#cov .n[open]')].map(e=>e.dataset.k)),von=(...st)=>I.filter(x=>st.includes(x.st)),n=x=>x.n;
  // Standard: feste Reihenfolge nach GROUPS. Nach Versorgung: je Bewertung eine Gruppe, die größten Lücken zuerst. „≥“ heißt: Bei mindestens einer Zutat fehlen Werte
  const wert=x=>x.st==='none'?'–':(x.st==='part'||!x.need&&x.part?'≥\u00a0':'')+(x.need?nf(x.pct)+'\u00a0%':sm(x.v)+'\u00a0'+x.u);
  const zeile=x=>`<details class="n ${x.st}${x.need?'':' frei0'}" data-k="${x.k}"${open.has(x.k)?' open':''}><summary><span class="s"><span>${x.n}</span>${x.need?`<span class="bar"><i style="width:${Math.min(100,x.pct/2)}%"></i></span>`:''}<b>${wert(x)}</b><em>${L[x.st]}</em></span></summary><div>${open.has(x.k)?info(x):''}</div></details>`;
  $('covhint').textContent=`${t.g?'':'Füge zuerst Zutaten hinzu. '}Bedarf nach ${N}. Die Linie markiert 100\u00a0%. Ohne Bedarfswert steht nur die Menge da. „≥“ heißt: Bei mindestens einer Zutat fehlen Werte. Das belegt keinen Mangel. Tippe auf einen Nährstoff für Beiträge der Zutaten und Vorschläge.`;
  const offen=(a,b)=>a.need&&b.need?a.pct-b.pct:0,gr=nachStatus?STATUS.map(k=>['s-'+k,L[k][0].toUpperCase()+L[k].slice(1),k==='low'||k==='near'?von(k).sort(offen):von(k)]):GROUPS.map(([T,a,b])=>['g-'+T,T,I.slice(a,b)]);
  $('cov').innerHTML=gr.map(([k,T,X])=>X.length?`<details class="grp" data-g="${k}"${zu.has(k)?'':' open'}><summary><h3>${T}</h3><small>${X.length}</small></summary>${X.map(zeile).join('')}</details>`:'').join('');
  const A=['over','low','near'].map(k=>[von(k).length,L[k]]).filter(x=>x[0]),z=A.reduce((s,x)=>s+x[0],0),g=von('part','none').length;
  $('kurz').textContent=!t.g?'Noch keine Zutaten.':(z?`${z} ${z===1?'Auffälligkeit':'Auffälligkeiten'}: ${A.map(x=>x.join(' ')).join(', ')}.`:'Keine Auffälligkeiten.')+(g?` Bei ${g} ${g===1?'Nährstoff':'Nährstoffen'} sind die Daten lückenhaft.`:'');
  const ohne=von('info').map(n);$('ohne').textContent=ohne.length?`Ohne Bedarfswert: ${ohne.join(', ')}.`:'';
  teil('atab',()=>$('atab').innerHTML=tafel('Alle Nährstoffe',['Nährstoff','Ration','Bedarf','Deckung','Bewertung'],[{n:'Energie',u:'kcal',v:t.kcal,need:need.kcal,pct:t.kcal/need.kcal*100,st:$('ebar').className.slice(4)},...GROUPS.flatMap(([,a,b])=>I.slice(a,b))].map(x=>[x.n+', '+x.u,x.st==='none'?'–':sm(x.v),x.need?sm(x.need):'–',x.st==='none'||x.st==='info'?'–':nf(x.pct)+' %',L[x.st]])));
  // Kennzahlen
  teil('fig',()=>$('fig').innerHTML=figures(s,need).map(x=>{const q=v=>Math.max(0,Math.min(100,(v-x.min)/(x.max-x.min)*100)),auf=x.b>=x.max,ok=x.v>=x.a&&(auf||x.v<=x.b),z=v=>nf(v,1),ziel=`${auf?'ab '+z(x.a):x.a<=x.min?'bis '+z(x.b):z(x.a)+' bis '+z(x.b)}${x.u.replace(':','zu')}`;
    return`<div><b><span class="v">${x.v==null?'keine Daten':nf(x.v,x.max<=8?2:1)+x.u}</span>${x.n}</b><div class="mt"><i style="left:${q(x.a)}%;right:${100-q(x.b)}%;border-radius:7px"></i>${x.v==null?'':`<u${ok?'':' class="aus"'} style="left:${q(x.v)}%"></u>`}</div><div class="ends"><span>${nf(x.min)}</span><span>${x.v==null?'':(ok?'im Zielbereich':x.v<x.a?'unter dem Ziel':'über dem Ziel')+(x.part?', Daten lückenhaft':'')}</span><span>${nf(x.max)}</span></div><p class="sub" style="margin:4px 0 0"><b>Zielbereich: ${ziel}.</b> ${x.h}</p></div>`}).join(''));
  teil('pq',()=>{PQ=F.map(({f})=>({n:f.n,x:f.prot,y:easy(k=>val(f,k),need.need,f.prot)})).filter(p=>p.x>=.5&&p.y!=null);scatter()});
}
// Beiträge und Vorschläge zu einem Nährstoff erst berechnen, wenn er geöffnet wird
const fuelle=d=>{const b=d?.lastElementChild;if(b&&!b.firstChild)b.innerHTML=infoZu(d.dataset.k)};
$('cov').addEventListener('click',e=>fuelle(e.target.closest('.n>summary')?.parentElement));
$('cov').addEventListener('toggle',e=>{const t=e.target;if(t.dataset.g)zu[t.open?'delete':'add'](t.dataset.g);else if(t.open)fuelle(t)},true);
$('nsicht').addEventListener('change',e=>{nachStatus=e.target.value==='status';out()});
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
const src=f=>esc(f.g+(f.s?', '+(f.q||f.s):''))+(S.mods[f.id]?' <span class="bad">geändert</span>':'');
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
