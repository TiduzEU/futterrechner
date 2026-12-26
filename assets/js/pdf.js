/* Tagesplan als PDF */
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
function druckOut(){const d=dog(),n=mitPlan().length;$('pdf1').textContent=`PDF für ${d.name||'diesen Hund'}`;$('pdf1').disabled=!druckDa(d);$('pdfall').textContent=`PDF für alle Hunde (${n})`;$('pdfall').disabled=!n;$('pdfinfo').textContent=!n?'Trage zuerst oben Zutaten mit Mengen ein.':druckDa(d)?'':`Für ${d.name||'diesen Hund'} gibt es noch keinen Tagesplan.`}
const drucke=async(D,n)=>{if(D.length&&await toFile(`Futterplan_${n.replace(/[^\p{L}\d]+/gu,'_')}_${stamp().slice(0,10)}.pdf`,planPdf(D.map(druckbar))))say('')};
$('pdf1').addEventListener('click',()=>drucke([dog()],dog().name||'Hund'));$('pdfall').addEventListener('click',()=>drucke(mitPlan(),'alle_Hunde'));
