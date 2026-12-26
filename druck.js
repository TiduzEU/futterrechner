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
/* ---- Druck: Tagesplan als PDF, DIN A4 quer ---- */
// Zeichenbreiten der PDF-Standardschriften, „556*3“ heißt dreimal 556
const BR=t=>t.split(' ').flatMap(x=>{const[w,n]=x.split('*').map(Number);return Array(n||1).fill(w)});
const HEL=[BR('278*2 355 556*2 889 667 191 333*2 389 584 278 333 278*2 556*10 278*2 584*3 556 1015 667*2 722*2 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667*2 611 278*3 469 556 333 556*2 500 556*2 278 556*2 222*2 500 222 833 556*4 333 500 278 556 500 722 500*3 334 260 334 584 350 556 350 222 556 333 1000 556*2 333 1000 667 333 1000 350 611 350*2 222*2 333*2 350 556 1000 333 1000 500 333 944 350 500 667 278 333 556*4 260 556 333 737 370 556 584 333 737 333 400 584 333*3 556 537 278 333*2 365 556 834*3 611 667*6 1000 722 667*4 278*4 722*2 778*5 584 778 722*4 667*2 611 556*6 889 500 556*4 278*4 556*7 584 611 556*4 500 556 500'),
  BR('278 333 474 556*2 889 722 238 333*2 389 584 278 333 278*2 556*10 333*2 584*3 611 975 722*4 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667*2 611 333 278 333 584 556 333 556 611 556 611 556 333 611*2 278*2 556 278 889 611*4 389 556 333 611 556 778 556*2 500 389 280 389 584 350 556 350 278 556 500 1000 556*2 333 1000 667 333 1000 350 611 350*2 278*2 500*2 350 556 1000 333 1000 556 333 944 350 500 667 278 333 556*4 280 556 333 737 370 556 584 333 737 333 400 584 333*3 611 556 278 333*2 365 556 834*3 611 722*6 1000 722 667*4 278*4 722*2 778*5 584 778 722*4 667*2 611 556*6 889 556*5 278*4 611*7 584 611*5 556 611 556')];
const W80='€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const win=s=>[...String(s).normalize('NFC').replace(/[\u00a0\u202f\t]/g,' ')].map(c=>{const i=W80.indexOf(c),n=c.codePointAt(0);return i>=0?128+i:n>=32&&n<256&&!(n>126&&n<160)?n:/\p{Extended_Pictographic}|\ufe0f|\u200d/u.test(c)?0:63}).filter(Boolean);
const breit=(s,g,f)=>win(s).reduce((a,c)=>a+HEL[f][c-32],0)*g/1000;
// Umbruch auf eine Breite, überlange Wörter werden geteilt
function bruch(s,b,g,f){const o=[];for(const abs of String(s).split('\n')){let z='';for(let w of abs.split(/\s+/)){while(breit(w,g,f)>b){if(z){o.push(z);z=''}let n=w.length;while(n>1&&breit(w.slice(0,n),g,f)>b)n--;o.push(w.slice(0,n));w=w.slice(n)}if(!z)z=w;else if(breit(z+' '+w,g,f)<=b)z+=' '+w;else{o.push(z);z=w}}o.push(z)}return o}
/* Zeilen aller Hunde nach Namen zusammenführen, die Reihenfolge jedes Hundes bleibt erhalten */
function planTabelle(D){
  const Z=[];for(const[di,d]of D.entries()){let pos=-1;const oft={};d.plan.m.forEach((r,i)=>{if(!r.z.length)return;const n=mName(r,i),b=tief(n),k=b+'|'+(oft[b]=(oft[b]||0)+1);let j=Z.findIndex(x=>x.k===k);if(j<0){j=pos+1;Z.splice(j,0,{k,n,c:new Map})}Z[j].c.set(di,r.z.map(z=>[gT(z.g),zName(z)]));pos=j})}
  const w=new Map,no=new Map;D.forEach((d,i)=>{if(d.plan.w.length)w.set(i,d.plan.w.map(z=>[gT(z.g),zName(z)]));if(d.plan.note.trim())no.set(i,d.plan.note.trim())});
  if(w.size)Z.push({n:'Wochenangabe',u:'Menge für 7 Tage',c:w,t:1});if(no.size)Z.push({n:'Notizen',c:no,t:2});return Z}
const gT=g=>+g>0?nf(+g,1)+' g':'';
function planPdf(D){
  const B=841.89,H=595.28,R=34,X0=112,titel='Futterplan Stand '+stamp().slice(0,10).split('-').reverse().join('.'),Z=planTabelle(D),S=[],JE=5,seiten=[];
  for(let a=0;a<D.length;a+=JE)seiten.push([...D.keys()].slice(a,a+JE));
  const zahl=v=>v.toFixed(2),hex=s=>'<'+win(s).map(c=>c.toString(16).padStart(2,'0')).join('')+'>';
  for(const sp of seiten){
    const cb=(B-2*R-X0)/sp.length,P=6,oben=H-R-34,platz=oben-R;let g,zeilen,zh,kopf;
    // Größte Schrift wählen, mit der alles auf eine Seite passt, sonst auf weitere Seiten umbrechen
    for(g of[13,12,11,10,9]){zh=g*1.3;kopf=Math.max(...sp.map(i=>bruch(D[i].name||'Ohne Namen',cb-2*P,g+1,1).length))*(g+1)*1.3+2*P;
      zeilen=Z.filter(z=>sp.some(i=>z.c.has(i))).map(z=>{const l=bruch(z.n,X0-2*P,g,1).map(t=>[t,1]).concat(z.u?bruch(z.u,X0-2*P,g-2,0).map(t=>[t,0]):[]);
        const c=sp.map(i=>{const v=z.c.get(i);if(!v)return[];if(z.t===2)return bruch(v,cb-2*P,g,0).map(t=>['',t,0]);const mb=Math.max(0,...v.map(x=>breit(x[0],g,1))),ab=mb?mb+7:0;return v.flatMap(([m,t])=>bruch(t,cb-2*P-ab,g,0).map((y,n)=>[n?'':m,y,ab,mb]))});
        return{l,c,t:z.t,n:Math.max(l.length,...c.map(x=>x.length))}});
      if(kopf+zeilen.reduce((a,z)=>a+z.n*zh+2*P,0)<=platz)break}
    const maxN=Math.floor((platz-kopf-2*P)/zh),stueck=zeilen.flatMap(z=>{const o=[];for(let a=0;a<z.n;a+=maxN)o.push({...z,l:a?[...z.l.slice(0,1),['Fortsetzung',0]]:z.l,c:z.c.map(x=>x.slice(a,a+maxN)),n:Math.min(maxN,Math.max(z.n-a,a?2:0))});return o});
    let c,y;const txt=(x,yy,s,gr,f)=>c.push(`BT /F${f+1} ${gr} Tf ${zahl(x)} ${zahl(yy)} Td ${hex(s)} Tj ET`),neu=()=>{c=[];S.push(c);txt(R,H-R-14,titel,18,1);y=oben;c.push(classic()?'0.98 0.90 0.72 rg':'0.90 0.92 0.89 rg',`${R} ${zahl(y-kopf)} ${zahl(B-2*R)} ${zahl(kopf)} re f`,'0 g');sp.forEach((i,n)=>bruch(D[i].name||'Ohne Namen',cb-2*P,g+1,1).forEach((t,q)=>txt(R+X0+n*cb+P,y-P-(g+1)*(1+q*1.3),t,g+1,1)));txt(R+P,y-P-(g+1),'Mahlzeit',g+1,1);rahmen(kopf);y-=kopf};
    const rahmen=h=>{c.push('0.45 G 0.7 w',`${R} ${zahl(y-h)} ${zahl(B-2*R)} ${zahl(h)} re S`);for(let n=0;n<sp.length;n++){const x=zahl(R+X0+n*cb);c.push(`${x} ${zahl(y)} m ${x} ${zahl(y-h)} l S`)}};
    neu();for(const z of stueck){const h=z.n*zh+2*P;if(y-h<R-.5)neu();if(z.t)c.push('0.96 g',`${R} ${zahl(y-h)} ${zahl(B-2*R)} ${zahl(h)} re f`,'0 g');
      z.l.forEach(([t,f],q)=>txt(R+P,y-P-g-q*zh,t,f?g:g-2,f));z.c.forEach((L,n)=>L.forEach(([m,t,ab,mb],q)=>{const x=R+X0+n*cb+P,yy=y-P-g-q*zh;if(m)txt(x+mb-breit(m,g,1),yy,m,g,1);txt(x+ab,yy,t,g,0)}));rahmen(h);y-=h}}
  if(S.length>1)S.forEach((c,i)=>{const t=`Seite ${i+1} von ${S.length}`;c.push(`BT /F1 9 Tf ${zahl(B-R-breit(t,9,0))} ${zahl(H-R-14)} Td ${hex(t)} Tj ET`)});
  // PDF-Datei zusammensetzen, reiner ASCII-Text
  const O=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${S.length}/Kids[${S.map((_,i)=>5+2*i+' 0 R').join(' ')}]>>`,...['Helvetica','Helvetica-Bold'].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
  S.forEach((c,i)=>{const t=c.join('\n');O.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${B} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6+2*i} 0 R>>`,`<</Length ${t.length}>>\nstream\n${t}\nendstream`)});
  let t='%PDF-1.4\n';const X=O.map((o,i)=>{const p=t.length;t+=`${i+1} 0 obj\n${o}\nendobj\n`;return p}),x=t.length;
  return t+`xref\n0 ${O.length+1}\n0000000000 65535 f \n${X.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${O.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`}
// Zutaten ohne Menge oder mit 0 g stehen nicht im PDF
const druckbar=d=>{const z=L=>L.filter(x=>+x.g>=.05);return{...d,plan:{...d.plan,m:d.plan.m.map(r=>({...r,z:z(r.z)})),w:z(d.plan.w)}}},druckDa=d=>planDa(druckbar(d).plan);
const mitPlan=()=>S.dogs.filter(druckDa).sort((a,b)=>abc(a.name||'',b.name||''));
function druckOut(){const d=dog(),n=mitPlan().length;$('pdf1').textContent=`PDF für ${d.name||'diesen Hund'}`;$('pdf1').disabled=!druckDa(d);$('pdfall').textContent=`PDF für alle Hunde (${n})`;$('pdfall').disabled=!n;$('pdfinfo').textContent=!n?'Lege zuerst im Reiter „Tagesplan“ einen Plan mit Mengen an.':druckDa(d)?'':`Für ${d.name||'diesen Hund'} gibt es noch keinen Tagesplan.`}
const drucke=async(D,n)=>{if(D.length&&await toFile(`Futterplan_${n.replace(/[^\p{L}\d]+/gu,'_')}_${stamp().slice(0,10)}.pdf`,planPdf(D.map(druckbar))))say('')};
$('pdf1').addEventListener('click',()=>drucke([dog()],dog().name||'Hund'));$('pdfall').addEventListener('click',()=>drucke(mitPlan(),'alle_Hunde'));
