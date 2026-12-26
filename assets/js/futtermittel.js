/* Eigene Futtermittel berechnen und prüfen */
/* ---- Futtermittel ---- */
function calcFeed(f){const m=Object.fromEntries(MACRO.map(([k])=>[k,mac(f,k)])),e=feedEnergy(m);if(f.mode==='an'&&!(m.prot||m.fat||m.fib||m.ash))e.kcal=0;if(f.mode!=='an')e.kcal=(+f.en||0)/(f.mode==='kj'?KJ:1);return{m,e}}
function feedFood(f,id){const{m,e}=calcFeed(f),o={id:id||uid(),n:full1(f).slice(0,140),g:katOf(f),s:'eigene Angabe',kcal:e.kcal,nfe:Math.max(0,e.nfe),...m,feed:wet(clone(f))};for(const[k]of MICRO)o[k]=mik(f,k);o.ret=o.a;return o}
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
  if(AAK.reduce((a,k)=>a+amt(f,k),0)>mac(f,'prot')+.05)w.push('Die Aminosäuren ergeben zusammen mehr als das Protein. Stimmt die Einheit?');
  return w.join(' ')}
