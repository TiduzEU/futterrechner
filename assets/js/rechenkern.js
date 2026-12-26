/* ===== Rechenkern: reine Funktionen, ohne Seitenzugriff ===== */
// Empfehlungen je 1000 kcal ME, FEDIAF Nutritional Guidelines 2024, Tab. III-3b
// [Schlüssel, Name, Einheit, Adult (95 kcal/kg^0,75), frühes Wachstum/Reproduktion, spätes Wachstum]
// Reihenfolge: Calcium und Phosphor zuerst (gehören über das Verhältnis zusammen), sonst alphabetisch, Vitamine A, B1–B12, C, D, E.
// Biotin und Vitamin C haben keine Empfehlung für Hunde
const NUT=[
['prot','Protein','g',52.1,62.5,50],['fat','Fett','g',13.75,21.25,21.25],
['ca','Calcium','mg',1450,2500,2000],['p','Phosphor','mg',1160,2250,1750],['cl','Chlorid','mg',430,830,830],['k','Kalium','mg',1450,1100,1100],['mg','Magnesium','mg',200,100,100],['na','Natrium','mg',290,550,550],
['fe','Eisen','mg',10.4,22,22],['j','Jod','mg',.3,.38,.38],['cu','Kupfer','mg',2.08,2.75,2.75],['mn','Mangan','mg',1.67,1.4,1.4],['se','Selen','µg',67.5,100,100],['zn','Zink','mg',20.8,25,25],
['a','Vitamin A','IE',1754,1250,1250],['b1','Vitamin B1','mg',.62,.45,.45],['b2','Vitamin B2','mg',1.74,1.05,1.05],['b3','Niacin (B3)','mg',4.74,3.4,3.4],['b5','Pantothensäure (B5)','mg',4.11,3,3],['b6','Vitamin B6','mg',.42,.3,.3],['bio','Biotin (B7)','µg',0,0,0],['b9','Folsäure (B9)','µg',74.7,54,54],['b12','Vitamin B12','µg',9.68,7,7],['vc','Vitamin C','mg',0,0,0],['d','Vitamin D','IE',159,138,125],['e','Vitamin E','IE',10.4,12.5,12.5],['cho','Cholin','mg',474,425,425],
['ala','Alpha-Linolensäure (ALA)','g',0,.2,.2],['ed','EPA + DHA','g',0,.13,.13],['la','Linolsäure (LA)','g',3.82,3.25,3.25],
['arg','Arginin','g',1.51,2.04,1.84],['his','Histidin','g',.67,.98,.63],['ile','Isoleucin','g',1.33,1.63,1.25],['leu','Leucin','g',2.37,3.23,2],['lys','Lysin','g',1.22,2.2,1.75],['met','Methionin','g',1.16,.88,.65],['mc','Methionin + Cystein','g',2.21,1.75,1.33],['phe','Phenylalanin','g',1.56,1.63,1.25],['pt','Phenylalanin + Tyrosin','g',2.58,3.25,2.5],['thr','Threonin','g',1.51,2.03,1.6],['trp','Tryptophan','g',.49,.58,.53],['val','Valin','g',1.71,1.7,1.4]];
// NRC 2006, empfohlene Zufuhr (RA) je 1000 kcal ME: [Adult, Welpe 4-14 Wochen, Welpe ab 14 Wochen, Trächtigkeit/Laktation]
// Umgerechnet: Vitamin A 379 RE = 1262 IE, Vitamin D 3,4 µg = 136 IE, Vitamin E 7,5 mg = 11,2 IE
const NRC={bio:[0,0,0,0],vc:[0,0,0,0],prot:[25,56.3,43.8,50],fat:[13.8,21.3,21.3,21.3],ca:[1000,3000,3000,1900],p:[750,2500,2500,1200],k:[1000,1100,1100,900],na:[200,550,550,500],cl:[300,720,720,750],mg:[150,100,100,150],cu:[1.5,2.7,2.7,3.1],j:[.22,.22,.22,.22],fe:[7.5,22,22,17],mn:[1.2,1.4,1.4,1.8],se:[87.5,87.5,87.5,87.5],zn:[15,25,25,24],a:[1262,1262,1262,1262],d:[136,136,136,136],e:[11.2,11.2,11.2,11.2],b1:[.56,.34,.34,.56],b2:[1.3,1.32,1.32,1.3],b3:[4.25,4.25,4.25,4.25],b5:[3.75,3.75,3.75,3.75],b6:[.375,.375,.375,.375],b9:[67.5,68,68,67.5],b12:[8.75,8.75,8.75,8.75],cho:[425,425,425,425],la:[2.8,3.3,3.3,3.3],ala:[.11,.2,.2,.2],ed:[.11,.13,.13,.13],arg:[.88,1.98,1.65,2.5],his:[.48,.98,.63,1.1],ile:[.95,1.63,1.25,1.78],leu:[1.7,3.22,2.05,5],lys:[.88,2.2,1.75,2.25],met:[.83,.88,.65,.78],mc:[1.63,1.75,1.33,1.55],phe:[1.13,1.63,1.25,2.08],pt:[1.85,3.25,2.5,3.08],thr:[1.08,2.03,1.58,2.6],trp:[.35,.58,.45,.3],val:[1.23,1.7,1.4,3.25]};
const NRC_SG=15**.75; // Bezug der Adult-Werte: Hund mit 15 kg, der 1000 kcal am Tag aufnimmt
const GROUPS=[['Makronährstoffe',0,2],['Aminosäuren',30,42],['Mineralstoffe',2,8],['Spurenelemente',8,14],['Vitamine',14,27],['Fettsäuren',27,30]];
const KJ=4.184;
// Wert eines Nährstoffs je 100 g; EPA + DHA wird aus beiden Einzelwerten gebildet
const val=(f,k)=>k==='ed'?(f.epa==null&&f.dha==null?null:(f.epa||0)+(f.dha||0)):k==='mc'?(f.met==null||f.cys==null?null:f.met+f.cys):k==='pt'?(f.phe==null||f.tyr==null?null:f.phe+f.tyr):f[k];
function ageDays(birth,now=new Date()){const[y,m,d]=birth.split('-').map(Number);return Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(y,m-1,d))/864e5)}
function dogNeed(d,now){
  const w=+d.w,ideal=+d.ideal,age=ageDays(d.birth,now),notes=[],parts=[]; // parts: [Name, Wert, Bezug]. Ohne Bezug: kcal je kg Stoffwechselgewicht, 'kg': je kg Körpergewicht, '%': Zuschlag auf die Summe
  if(!(w>0&&ideal>0)||!(age>=0))return null;
  const repro=['t1','t2','lakt'].includes(d.status),grow=!repro&&age<365;
  const stage=repro?'repro':age<98?'early':grow?'late':'adult';
  const nrcE=d.en==='nrc',nrcN=d.norm==='nrc';
  const sg=(grow?w:ideal)**.75;let kcal;
  if(grow){
    const r=w/ideal,f=nrcE?130*3.2*(Math.exp(-.87*Math.min(1,r))-.1):r<.5?210:r<.8?175:140;
    kcal=f*sg;parts.push([`Wachstum bei ${Math.round(r*100)} % des Endgewichts`,f]);
    if(age<56)notes.push('Der Welpe ist jünger als 8 Wochen. In diesem Alter bitte nur nach tierärztlicher Vorgabe füttern.');
  }else if(d.status==='t1'||d.status==='t2'){
    kcal=132*sg+(d.status==='t2'?26*w:0);parts.push(['Trächtigkeit',132]);
    if(d.status==='t2')parts.push(['Zuschlag ab Woche 5',26,'kg']);
  }else if(d.status==='lakt'){
    const n=Math.min(8,Math.max(1,+d.pups||1)),L=[.75,.95,1.1,1.2][(+d.week||1)-1];
    // NRC/FEDIAF: 24 kcal je kg für Welpe 1-4, 12 kcal je kg für Welpe 5-8
    const add=(24*Math.min(n,4)+12*Math.max(0,n-4))*L;
    kcal=145*sg+add*w;parts.push(['Laktation',145],[`Zuschlag für ${n} Welpen, Säugewoche ${+d.week||1}`,+add.toFixed(1),'kg']);
  }else{
    let f;
    if(nrcE&&+d.nrcf>0){f=+d.nrcf;parts.push(['NRC: gewählter Faktor',f])}
    else if(nrcE){const x=d.act==='a1'?['NRC: wenig aktiver Hund',95]:age<730?['NRC: junger, aktiver Hund',140]:age>=2555?['NRC: älterer, aktiver Hund',105]:['NRC: aktiver Hund',130];f=x[1];parts.push(x)}
    else{f={a1:88,a2:98,a3:120}[d.act];parts.push([{a1:'Aktivität bis 1 h',a2:'Aktivität bis 2,5 h',a3:'Aktivität über 2,5 h'}[d.act],f]);
    const add=(t,v)=>{f+=v;parts.push([t,v])};
    if(d.group==='g')add('Gruppenhaltung',10);
    if(age<730)add('Junghund',15);else if(age>=2555)add('Senior ab 7 Jahren',-5);
    if(d.status==='rint')add('Intakter Rüde',10);
    if(+d.breed)add(+d.breed>0?'Rasse mit erhöhtem Bedarf':'Rasse mit geringem Bedarf',+d.breed);}
    kcal=f*sg;const r=w/ideal;
    if(r>=1.1){kcal=70*sg;parts.length=0;parts.push(['Übergewicht: Ruhebedarf',70]);notes.push(`${Math.round((r-1)*100)} % über dem Idealgewicht. Gerechnet wird mit dem Ruhebedarf zum Abnehmen. Eine Diät bitte tierärztlich begleiten und regelmäßig wiegen.`)}
    else if(r<=.9){kcal*=1.2;parts.push(['Untergewicht',20,'%']);notes.push(`${Math.round((1-r)*100)} % unter dem Idealgewicht. Gerechnet wird mit 20 % Zuschlag. Die Ursache bitte tierärztlich abklären.`)}
  }
  const need={},max={};
  for(const[k,,,ad,early,late]of NUT){
    if(nrcN){const q=NRC[k];need[k]=stage==='adult'?q[0]/NRC_SG*sg:q[{early:1,late:2,repro:3}[stage]]*kcal/1000;continue}
    // Erwachsene: Mikronährstoffe hängen am Stoffwechselgewicht, nicht an der Aktivität
    need[k]=stage==='adult'?ad*.095*sg:(stage==='late'?late:early)*kcal/1000;
  }
  if(!nrcN&&stage==='late'&&ideal>15)need.ca=2500*kcal/1000;
  const caMax={adult:6250,early:4000,repro:4000,late:4500}[stage];
  Object.assign(max,{ca:caMax,ret:1e5,d:800},stage==='early'||stage==='repro'?{la:16.25}:{},grow?{lys:7}:{},stage==='adult'?{p:4000}:{});
  if(nrcN){for(const k in max)delete max[k];Object.assign(max,{d:800,la:16.3,ed:2.8,ret:stage==='adult'?53300:12500});if(grow)max.ca=4500}
  const cap=stage==='adult'?2:stage==='late'?(ideal>15?1.6:1.8):1.6;
  return{kcal,sg,stage,age,parts,notes,need,max,capMax:cap};
}
// Formel 1a: NRC-4-Schritt-Gleichung für verarbeitetes Futter, kcal je 100 g
function feedEnergy({prot,fat,fib,ash,h2o}){
  const nfe=100-prot-fat-fib-ash-h2o,ts=100-h2o;
  const ge=5.7*prot+9.4*fat+4.1*(nfe+fib),dig=91.2-1.43*(fib/ts*100);
  return{nfe,ts,kcal:ge*dig/100-1.04*prot};
}
// Formel 1b: Atwater für unverarbeitete Lebensmittel, kcal je 100 g
const foodKcal=f=>f.kcal??(4*f.prot+9*f.fat+4*f.nfe);
const EXTRA=['ret','n3','n6','cys','nfe','fib','ash','h2o']; // werden summiert, haben aber keinen Bedarfswert
function sumRecipe(rows,find){
  const t={kcal:0,g:0},miss={};
  for(const r of rows){const f=find(r.id),g=+r.g||0;if(!f||!g)continue;
    t.g+=g;t.kcal+=foodKcal(f)*g/100;
    for(const k of[...NUT.map(n=>n[0]),...EXTRA]){const v=val(f,k);if(v==null){if(!EXTRA.includes(k))(miss[k]??=[]).push(f.n)}else t[k]=(t[k]||0)+v*g/100}
  }return{t,miss};
}
function rate(k,sum,miss,dog){
  const v=sum[k]||0,nd=dog.need[k],pct=nd?v/nd*100:0,m=dog.max[k==='a'?'ret':k],x=k==='a'?(sum.ret||0):v;
  const over=m&&sum.kcal>0&&x/Math.max(sum.kcal,dog.kcal)*1000>m;
  const part=miss[k]?.length>0;
  const st=over?'over':!nd?(part&&!v?'none':'info'):pct>=99.5?'ok':part?(v?'part':'none'):pct>=80?'near':'low';
  return{v,pct,st,part};
}

/* ---- Kennzahlen ---- */
const AA10=['arg','his','ile','leu','lys','mc','pt','thr','trp','val'],AA12=[...AA10,'met','phe'];
// EASy: Anteil essentieller Aminosäuren am Protein, den die knappste Aminosäure zulässt. Aus dem Beispiel des Originals abgeleitet.
function easy(get,need,prot){if(!(prot>0))return null;let m=Infinity,sum=0;for(const k of AA12){const v=get(k);if(v==null)return null;m=Math.min(m,v/need[k])}for(const k of AA10)sum+=need[k];return m*sum/prot*100}
function figures(s,dog){
  const t=s.t,dm=t.g-(t.h2o||0),g=k=>(t[k]||0)/1000,gap=(...k)=>k.some(x=>s.miss[x]?.length),mj=t.kcal*KJ/1000,pu=(t.n3||0)+(t.n6||0);
  // KAB in mmol je 100 g Trockensubstanz, Schwefel aus Methionin (21,5 %) und Cystein (26,5 %)
  const kab=dm>0?(50*g('ca')+82*g('mg')+43*g('na')+26*g('k')-65*g('p')-28*g('cl')-64*((t.met||0)*.215+(t.cys||0)*.265))/dm*100:null;
  return[
    {n:'EASy, nutzbare essentielle Aminosäuren',v:easy(k=>t[k]||0,dog.need,t.prot),u:' %',min:0,max:40,a:20,b:40,part:gap(...AA12),h:'Anteil am Protein, begrenzt durch die knappste Aminosäure.'},
    {n:'Protein je MJ',v:mj?(t.prot||0)/mj:null,u:' g',min:0,max:30,a:10,b:20,h:'Zur Erhaltung reichen etwa 10 bis 15 g, übliches Futter liegt bei 15 bis 20 g.'},
    {n:'Calcium zu Phosphor',v:t.p?(t.ca||0)/t.p:null,u:' : 1',min:0,max:3,a:1,b:dog.capMax,part:gap('ca','p'),h:'Die Obergrenze hängt von der Lebensphase ab.'},
    {n:'Harn-pH, geschätzt',v:kab==null?null:kab*.019+6.5,u:'',min:5,max:8,a:6,b:7,part:gap('ca','p','mg','na','k','cl','mc'),h:'Aus der Kationen-Anionen-Bilanz des Futters geschätzt. Eine Messung beim Tierarzt ersetzt das nicht.'},
    {n:'Omega-6 zu Omega-3',v:t.n3>0?(t.n6||0)/t.n3:null,u:' : 1',min:0,max:12,a:2,b:5,part:gap('la','ala'),h:'Richtwert etwa 4 zu 1.'},
    {n:'Pflanzlicher Anteil am Omega-3',v:t.n3>0?Math.min(100,(t.ala||0)/t.n3*100):null,u:' %',min:0,max:100,a:0,b:30,part:gap('ala'),h:'Hunde wandeln pflanzliche Linolensäure nur schlecht in EPA und DHA um.'},
    {n:'Vitamin E je g Omega-Fettsäuren',v:pu>0?(t.e||0)/1.49/pu:null,u:' mg',min:0,max:2,a:.6,b:2,part:gap('e','la'),h:'Schützt die empfindlichen Fettsäuren.'}];
}
