/* Reiter und Erklärblasen */
/* ---- Reiter ---- */
const TABS=['hund','ration','tagesplan','mehr'],MEHR=['futtermittel','daten','ansicht','rechnen','grenzen','quellen'];
// Adressen wie #futtermittel oder #daten führen in den Reiter „Mehr“ an die passende Stelle
function tab(k,focus){k={fertigfutter:'futtermittel',tagebuch:'tagesplan'}[k]||k;const z=MEHR.includes(k)?$(k):null;if(z)k='mehr';if(!TABS.includes(k))k='hund';aktiv=k;for(const t of TABS){$(t).hidden=t!==k;const b=$('t-'+t);b.setAttribute('aria-selected',t===k);b.tabIndex=t===k?0:-1}if(focus)$('t-'+k).focus();$('t-'+k).scrollIntoView({block:'nearest',inline:'nearest'});if(S){if(k==='tagesplan')planRows();else ZEIG[k](dog())}if(z){if('open'in z)z.open=true;z.scrollIntoView({block:'start'})}return z}
document.querySelector('.tabs').addEventListener('click',e=>{const k=e.target.dataset.tab;if(k&&location.hash.slice(1)!==k)location.hash=k;else if(k)tab(k)});
document.querySelector('.tabs').addEventListener('keydown',e=>{const i=TABS.indexOf(aktiv),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:-1}[e.key];if(n==null)return;e.preventDefault();const k=TABS[(n+TABS.length)%TABS.length];location.hash=k;tab(k,true)});
addEventListener('hashchange',()=>{say('');blaseZu();if(tab(location.hash.slice(1)))return;const n=document.querySelector('.tabs');if(scrollY>n.offsetTop)scrollTo(0,n.offsetTop)});tab(location.hash.slice(1));
/* ---- Erklärblasen ---- */
// Ein Knopf je Reiter. Zu geht die Blase mit dem Knopf, mit Escape und bei einem Tipp daneben
const blaseZu=(f)=>{const b=document.querySelector('.hilfe[aria-expanded=true]');if(!b)return;b.setAttribute('aria-expanded','false');$(b.getAttribute('aria-controls')).hidden=true;if(f)b.focus()};
document.addEventListener('click',e=>{const b=e.target.closest('.hilfe'),auf=b?.getAttribute('aria-expanded')==='false';if(!e.target.closest('.blase'))blaseZu();if(auf){b.setAttribute('aria-expanded','true');$(b.getAttribute('aria-controls')).hidden=false}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')blaseZu(true)});
