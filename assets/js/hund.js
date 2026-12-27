/* Steuert das 3D-Modell: Rasse, Farbe und Größe nach Alter */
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
async function lade3(r){if(r==='andere')await skript('assets/models/gemaelde.js');else if(EIGENE[r])await skript(`assets/models/${r}.js`);else{const alt={...window.HUND3D};await skript('assets/models/pudel.js');for(const k in alt)HUND3D[k]??=alt[k]}await skript('assets/js/hund3d.js');if(aktiv==='hund')dog3(dog())}
let alt3='';
// Welches Modell gezeigt wird: normalerweise das der Rasse
const EIGENE={leni:'Leni, Großpudel mit langem Ohrhaar',cashel:'Cashel, junger Großpudel mit Lockenfell'};
const modell3=d=>{const n=(d.name||'').trim().toLowerCase();return d.rasse==='koenigspudel'&&Object.hasOwn(EIGENE,n)?n:d.rasse};
/* ---- Geburtstag: Rahmen mit Luftballons und Konfetti um das 3D-Modell ---- */
// Am 29. Februar Geborene feiern in Nicht-Schaltjahren am 1. März
function hatGeburtstag(birth,j=new Date()){const[y,m,t]=(birth||'').split('-').map(Number);if(!(y<j.getFullYear()))return false;const g=new Date(j.getFullYear(),m-1,t);return g.getMonth()===j.getMonth()&&g.getDate()===j.getDate()}
let feierHund=null;
function feier(d){const c=$('dog3d'),an=!c.hidden&&hatGeburtstag(d.birth),alt=$('feier');
  if(!an){alt?.remove();feierHund=null;return false}
  if(alt&&feierHund===d)return true;alt?.remove();feierHund=d;
  const ballon=(x,y,r,f,k)=>`<g class="b f${f}"><path class="schnur" d="M${x} ${y+r*1.32}Q${x-4} ${(y+k)/2+12} 50 ${k}"/><path d="M${x} ${y+r*1.18}l-3.4 5.6h6.8z"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.2}"/><ellipse class="glanz" cx="${x-r*.36}" cy="${y-r*.48}" rx="${r*.2}" ry="${r*.34}" transform="rotate(24 ${x-r*.36} ${y-r*.48})"/></g>`;
  const strauss=(s,f)=>`<svg class="ballons ${s}" viewBox="0 0 100 150">${ballon(72,46,19,f[0],146)+ballon(28,58,18,f[1],146)+ballon(48,30,21,f[2],146)}</svg>`;
  // Konfetti fällt einmal herab und bleibt am Rand liegen, die Mitte bleibt für den Hund frei
  let z=7;const zu=()=>(z=z*16807%2147483647)/2147483647;let k='';
  for(let i=0;i<46;i++){const rand=i%5,x=rand<2?zu()*96+1:rand===2?zu()*9+1:rand===3?zu()*9+89:zu()*70+15,y=rand<2?zu()*9+89:rand<4?zu()*60+28:zu()*5+1;
    k+=`<i class="f${(i*2+(i/5|0))%5} k${i%3}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--w:${zu()*180|0}deg;--v:${(zu()*1.6).toFixed(2)}s;--d:${(1.8+zu()*1.4).toFixed(2)}s"></i>`}
  c.insertAdjacentHTML('afterend',`<div id="feier" aria-hidden="true">${k+strauss('links',[0,1,2])+strauss('rechts',[3,2,0])}</div>`);return true}
// Bleibt die App über Mitternacht offen, beim Zurückkehren neu prüfen
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&aktiv==='hund')dog3(dog())});
function dog3(d){const c=$('dog3d'),da=!!WUCHS[d.rasse],m=modell3(d),farbe=EIGENE[m]?'schwarz':d.farbe;if(da&&(typeof HUND3D==='undefined'||!HUND3D[m]||typeof Hund3D==='undefined'))setTimeout(()=>lade3(m).catch(()=>c.hidden=!v3),0);
  const on=typeof Hund3D!=='undefined'&&typeof HUND3D!=='undefined'&&!!HUND3D[m];if(on&&!v3&&!v3x){try{c.hidden=false;v3=Hund3D.view(c)}catch(e){console.error(e)}v3x=!v3}
  c.hidden=!da||v3x&&!v3;c.setAttribute('aria-label',on?`3D-Modell: ${{kleinpudel:'Kleinpudel im Puppy Clip',koenigspudel:'Großpudel in Moderner Schur',...EIGENE}[m]||'gemalter Pudel mit Pompons an den Pfoten'}, Farbe ${!EIGENE[m]&&$('d-farbe').selectedOptions[0]?.textContent||'Schwarz'}. Zum Drehen ziehen oder Pfeiltasten nutzen.`:'');const w=wuchs(d),t=w.g<.985?`${w.a<7?'Neugeboren':w.a<14?'Mit 1 Woche':w.a<112?`Mit ${Math.floor(w.a/7)} Wochen`:`Mit ${Math.floor(w.a/30.4)} Monaten`} etwa ${nf(w.g*100)}\u00a0% der Endgröße`:'';$('dog3dinfo').textContent=t;$('dog3dinfo').hidden=!t||c.hidden;if(t)c.setAttribute('aria-label',c.getAttribute('aria-label')+' '+t+'.');const n=[m,farbe,w.g].join();if(on&&v3&&n!==alt3){alt3=n;v3.show(m,farbe,w.g)}
  if(feier(d)&&on)c.setAttribute('aria-label',`${c.getAttribute('aria-label')} Heute hat ${(d.name||'').trim()||'dein Hund'} Geburtstag.`)}
