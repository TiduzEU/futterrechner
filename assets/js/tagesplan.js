/* Tagesplan: Ration auf Mahlzeiten verteilen */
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
  $('pnote').value=p.note;planOut()}
function planOut(){
  const d=dog(),p=d.plan,s=planSum(p),R=d.rows.filter(r=>find(r.id));p.w.forEach((x,i)=>{const c=$('pw'+i);if(c)c.textContent=`= ${nf((+x.g||0)/7,1)} g am Tag`});
  const soll=new Map(R.map(r=>[r.id,+r.g||0])),ids=[...soll.keys(),...[...s.keys()].filter(i=>!soll.has(i))],nm=i=>find(i)?.n||[...p.m.flatMap(r=>r.z),...p.w].find(z=>z.id===i)?.n||'Unbekannt',g=v=>nf(v,1)+'\u00a0g';let rest=0;
  // Offenes ist kein Fehler und bleibt neutral. Nur zu viel Verteiltes ist eine Warnung
  $('prat').innerHTML=ids.length?ids.map(i=>{const a=s.get(i)||0,b=soll.get(i),x=b==null?null:b-a,ok=x!=null&&Math.abs(x)<.06;if(!ok&&x>0)rest+=x;
    return`<div class="${ok?'ok':x==null||x<0?'warn':''}"><span>${esc(nm(i))}<small>${b==null?g(a):`${g(a)} von ${g(b)}`}</small></span><b>${ok?'verteilt':x==null?'nicht in der Ration':x>0?g(x)+' offen':g(-x)+' zu viel'}</b></div>`}).join('')+`<div class="sum"><span>Insgesamt offen</span><b>${g(rest)}</b></div>`:'<p class="sub">Lege im Reiter „Ration“ zuerst Zutaten an.</p>';druckOut();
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
