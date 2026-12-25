/* Installation, Offline-Betrieb und Updates */
{
const box=document.getElementById('update');
// Bittet den Browser, die Daten nicht von sich aus zu löschen. Eine Garantie ist das nicht.
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol!=='file:'){
  let asked=false;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const offer=w=>{if(!w||!navigator.serviceWorker.controller)return;box.hidden=false;document.getElementById('updateok').onclick=()=>{asked=true;w.postMessage('aktivieren')}};
    offer(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w.addEventListener('statechange',()=>{if(w.state==='installed')offer(w)})});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }).catch(e=>console.error(e));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
}
}
