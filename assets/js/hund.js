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
function dog3(d){const c=$('dog3d'),da=!!WUCHS[d.rasse],m=modell3(d),farbe=EIGENE[m]?'schwarz':d.farbe;if(da&&(typeof HUND3D==='undefined'||!HUND3D[m]||typeof Hund3D==='undefined'))setTimeout(()=>lade3(m).catch(()=>c.hidden=!v3),0);
  const on=typeof Hund3D!=='undefined'&&typeof HUND3D!=='undefined'&&!!HUND3D[m];if(on&&!v3&&!v3x){try{c.hidden=false;v3=Hund3D.view(c)}catch(e){console.error(e)}v3x=!v3}
  c.hidden=!da||v3x&&!v3;c.setAttribute('aria-label',on?`3D-Modell: ${{kleinpudel:'Kleinpudel im Puppy Clip',koenigspudel:'Großpudel in Moderner Schur',...EIGENE}[m]||'gemalter Pudel mit Pompons an den Pfoten'}, Farbe ${!EIGENE[m]&&$('d-farbe').selectedOptions[0]?.textContent||'Schwarz'}. Zum Drehen ziehen oder Pfeiltasten nutzen.`:'');const w=wuchs(d),t=w.g<.985?`${w.a<7?'Neugeboren':w.a<14?'Mit 1 Woche':w.a<112?`Mit ${Math.floor(w.a/7)} Wochen`:`Mit ${Math.floor(w.a/30.4)} Monaten`} etwa ${nf(w.g*100)}\u00a0% der Endgröße`:'';$('dog3dinfo').textContent=t;$('dog3dinfo').hidden=!t||c.hidden;if(t)c.setAttribute('aria-label',c.getAttribute('aria-label')+' '+t+'.');const n=[m,farbe,w.g].join();if(on&&v3&&n!==alt3){alt3=n;v3.show(m,farbe,w.g)}}
