/* Rationen und Zutatenwerte speichern, Dateien ausgeben */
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
  try{
    // Als installierte App auf iPad und iPhone: Teilen-Menü mit „In Dateien sichern“
    if(navigator.standalone&&navigator.canShare){const f=new File([data],name,{type:/\.csv$/.test(name)?'text/csv':/\.pdf$/.test(name)?'application/pdf':'application/json'});
      if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name!=='AbortError')throw e;return false}}}
      const a=document.createElement('a'),type=/\.csv$/.test(name)?'text/csv;charset=utf-8':/\.pdf$/.test(name)?'application/pdf':'application/json';
      // Firefox auf iPad und iPhone ignoriert a.download und nimmt den letzten Teil der Adresse als Dateinamen.
      // Deshalb steht der Name zusätzlich hinter #/. Der Link bleibt bewusst außerhalb der Seite, sonst fängt Firefox den Klick ab.
      const url=URL.createObjectURL(new Blob([data],{type})),U={ä:'ae',ö:'oe',ü:'ue',Ä:'Ae',Ö:'Oe',Ü:'Ue',ß:'ss'};
      a.href=url+'#/'+name.replace(/[äöüÄÖÜß]/g,c=>U[c]).replace(/[^\w.-]/g,'_');a.download=name;
      // Manche Browser zeigen PDFs an, statt sie zu laden. Dann in einem neuen Tab, damit die App offen bleibt. Mit „opener“ kann er die Datei aus dieser App auch lesen.
      if(type==='application/pdf'){a.target='_blank';a.rel='opener'}
      a.click();setTimeout(()=>URL.revokeObjectURL(url),12e4);return true
  }catch{}
  say('Die Datei wurde nicht gespeichert. Versuche es noch einmal oder öffne die App in Safari, Chrome oder Firefox.')}
$('gespeichert').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b)return;const i=+b.dataset.i,a=b.dataset.do,o=(a.startsWith('calc')?dog().saves:S.sets)[i];if(!o)return;
  mark();if(a==='calcload')loadCalc(o);if(a==='setload')loadSet(o);if(a==='calcdel'){dog().saves.splice(i,1);say('Gelöscht.',true)}if(a==='setdel'){S.sets.splice(i,1);say('Gelöscht.',true)}all();if(a.endsWith('del')){const B=document.querySelectorAll(`[data-do="${a}"]`);fokus(B[Math.min(i,B.length-1)]||$(a.slice(0,-3)+'save'))}});
