const V="gym-v10";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="gym-img").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(u.origin===location.origin){
    e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
    return;
  }
  if(u.hostname==="raw.githubusercontent.com"&&u.pathname.includes("/free-exercise-db/")){
    if(u.pathname.endsWith(".json")){
      e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open("gym-img").then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
    }else{
      e.respondWith(caches.open("gym-img").then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
    }
  }
});

let restEnd=0;
self.addEventListener("message",e=>{
  const d=e.data||{};if(d.type!=="rest")return;
  restEnd=d.end||0;const my=restEnd;if(!my)return;
  const wait=Math.max(0,my-Date.now());
  e.waitUntil(new Promise(r=>setTimeout(r,wait)).then(async()=>{
    if(restEnd!==my)return;
    const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cs.some(c=>c.visibilityState==="visible"))return;
    return self.registration.showNotification("Rest over",{body:"Next set!",tag:"rest",renotify:true,vibrate:[500,150,500,150,500],requireInteraction:false,icon:"icon-192.png"});
  }));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(cs=>cs[0]?cs[0].focus():self.clients.openWindow("./")))});
