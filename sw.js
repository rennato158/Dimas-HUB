/* Dimas HUB · service worker: permite instalar o app e abre mais rápido.
   A página e os dados vêm sempre da rede quando há conexão (nada desatualizado);
   sem conexão, abre a última versão guardada. Firebase, YouTube e Google não passam por aqui. */
const CACHE='dimas-hub-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./assets/cut.js','./assets/logo-dimas-hub.svg','./assets/logo-dimas-hub-texto.svg','./assets/logo-dimas-branco.png','./assets/capa-jogo.jpg','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);
  if(url.origin!==location.origin)return; // só arquivos do próprio site
  e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
});
// toque no aviso: volta para o app aberto ou abre o Hub
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.startsWith(url));return c?c.focus():self.clients.openWindow(url)}))});
