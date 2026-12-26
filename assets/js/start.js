/* Datensätze, Zahlenfelder und Start. Muss als letzte Datei der App laden */
/* ---- Datensätze ---- */
// Nur noch sichtbar, wenn aus früheren Versionen mehrere Datensätze vorhanden sind
function profOut(){$('prof').innerHTML=PR.list.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');$('prof').value=PR.cur;$('profbox').hidden=PR.list.length<2;oldOut();expOut()}
function expOut(){const x=prof().exp;$('expinfo').textContent=x?`Letzter Export: ${x.slice(0,10).split('-').reverse().join('.')} um ${x.slice(11)} Uhr.`:'Noch nicht exportiert.'}
async function openProf(id,fresh){await keep();PR.cur=id;saveP();let s=fresh;if(!s)try{s=JSON.parse(localStorage.getItem(keyOf(id)))}catch{}S=norm(valid(s)?s:empty());past=[];all();profOut()}
const empty=()=>({cur:0,own:[],mods:{},sets:[],dogs:[{...dog0(),name:'Mein Hund'}]});
$('prof').addEventListener('change',async e=>{await openProf(e.target.value);say(`„${prof().name}“ ist geöffnet.`)});
$('old').addEventListener('click',async e=>{const k=e.target.dataset.old;if(!k)return;try{const v=await DB.get(k),s=JSON.parse(v.d);if(!valid(s))throw 0;mark();S=norm(s);all();say(`Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wiederhergestellt. „Rückgängig“ holt den vorigen zurück.`)}catch{say('Dieser Stand ließ sich nicht öffnen.')}});
// Zweites Fenster derselben App: Änderungen übernehmen statt überschreiben
addEventListener('storage',e=>{if(e.key!==keyOf(PR.cur)||!e.newValue)return;try{const s=JSON.parse(e.newValue);if(valid(s)&&e.newValue!==JSON.stringify(S)){S=norm(s);past=[];all()}}catch{}});
// Nach weiteren Eingaben würde „Rückgängig“ in der Meldung etwas anderes zurückholen, deshalb ausblenden
document.addEventListener('input',()=>{if(!$('msgundo').hidden)say('')});
/* ---- Design ---- */
$('stil').value=Design.stil();$('stil').addEventListener('change',e=>{Design.setzeStil(e.target.value);ZEIG[aktiv](dog())});
if(Design.modusWahl){const zeig=()=>{const dk=Design.dunkel();$('design').innerHTML=ic(dk?'sonne':'mond')+(dk?'Heller Modus':'Dunkler Modus')};
  $('design').hidden=false;zeig();document.addEventListener('designwechsel',zeig);$('design').addEventListener('click',()=>Design.setzeModus(Design.dunkel()?'light':'dark'))}
/* ---- Zahlenfelder ---- */
document.addEventListener('wheel',e=>{const a=document.activeElement;if(a?.type==='number'&&a===e.target)a.blur()},{passive:true});
// Firefox richtet sich nach der Sprache der Seite und versteht das Komma selbst
if((1.5).toLocaleString().includes('.')&&!CSS.supports('-moz-appearance','none'))document.addEventListener('beforeinput',e=>{if(e.data===','&&e.target.type==='number'){e.preventDefault();document.execCommand('insertText',false,'.')}});
/* ---- Start ---- */
async function boot(){let s;try{s=JSON.parse(localStorage.getItem(keyOf(PR.cur)))}catch{}
  const have=valid(s);S=norm(have?s:start());all();profOut();window.rechnerBereit=true;
  // Hauptspeicher leer, aber ein Tagesstand vorhanden: automatisch zurückholen
  if(!have){clearTimeout(timer);dirty=false;try{const k=(await DB.keys()).filter(x=>x.startsWith(PR.cur+'|')).sort().pop();if(k){const v=JSON.parse((await DB.get(k)).d);if(valid(v)){S=norm(v);past=[];all();profOut();say(`Der letzte gesicherte Stand vom ${k.split('|')[1].split('-').reverse().join('.')} wurde wiederhergestellt.`)}}}catch{}}}
boot();
