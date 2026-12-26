/* Design „Modern“ oder „Classic“ und heller oder dunkler Modus, für alle Seiten.
   Lädt im Kopf vor dem ersten Zeichnen, sonst blitzt das andere Design auf. Die Wahl bleibt auf diesem Gerät und steht nicht in der CSV. */
const Design=(()=>{
const W=document.documentElement,DM=matchMedia('(prefers-color-scheme:dark)'),lies=k=>{try{return localStorage.getItem(k)}catch{}},merke=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const stil=()=>W.dataset.stil==='classic'?'classic':'modern',dunkel=()=>(W.dataset.theme||(DM.matches?'dark':'light'))==='dark';
// Es gilt immer nur eines der beiden Stylesheets
const blatt=()=>{for(const n of['modern','classic'])document.getElementById('css-'+n).media=n===stil()?'all':'not all'};
function zeig(){const dk=dunkel(),cl=stil()==='classic',logo=document.getElementById('logo');
  document.querySelector('meta[name=theme-color]').content=cl?dk?'#54390a':'#f6bd3b':dk?'#1b332b':'#203c34';
  document.getElementById('fav').href=dk?'IMG-20261226-WA0004.jpg':'IMG-20261226-WA0003.jpg';
  // Logo nach dem Hintergrund im Kopf: Modern ist dort immer dunkel, Classic nur im dunklen Modus
  const src=`assets/images/logo-${dk||!cl?'dunkel':'hell'}.svg`;if(logo&&logo.getAttribute('src')!==src)logo.src=src;
  document.dispatchEvent(new Event('designwechsel'))}
const t=lies('futterrechner-design');if(t==='light'||t==='dark')W.dataset.theme=t;
if(lies('futterrechner-stil')==='classic')W.dataset.stil='classic';
blatt();document.addEventListener('DOMContentLoaded',zeig);DM.addEventListener('change',zeig);
return{stil,dunkel,modusWahl:CSS.supports('color','light-dark(#fff,#000)'),
  setzeStil(v){W.dataset.stil=v;merke('futterrechner-stil',v);blatt();zeig()},
  setzeModus(v){W.dataset.theme=v;merke('futterrechner-design',v);zeig()}};
})();
