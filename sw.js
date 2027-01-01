// 채팅 알림, 한 번 받은 사진, 인터넷이 없을 때 쓸 화면을 맡는다
const CSS='https://fonts.googleapis.com/css2?family=Jua&display=swap', HOME=new URL('./',registration.scope).href;
const hold=async(k,u=k)=>{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:k===HOME?'no-cache':'default'}); if(!r.ok)throw Error(r.status+' '+k); const c=await caches.open('app'); await c.put(k,r.clone()); return r};
// 화면이 쓰는 코드의 주소는 화면 글에서 찾는다
addEventListener('install',e=>{skipWaiting();e.waitUntil((async()=>{const t=await(await hold(HOME)).text(), lib=/<script src="([^"]+)"/.exec(t)?.[1]; await Promise.all([lib&&hold(lib),hold(CSS)])})().catch(console.error))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
const wins=()=>clients.matchAll({type:'window',includeUncontrolled:true});
const chat=g=>new URL('./#chat='+g,registration.scope).href;
// 지금 그 채팅을 보고 있는지 화면에 묻는다
const reading=(c,g)=>new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=e=>r(e.data===true);setTimeout(r,500,false);c.postMessage({ask:g},[m.port2])});
addEventListener('push',e=>{
  // 새 아이폰은 받은 글 그대로 스스로 띄우고, 누르면 적힌 주소를 연다
  if(e.notification||e.proposedNotification)return;
  e.waitUntil((async()=>{
  let d={}; try{d=e.data.json()}catch{}
  // 애플은 알림을 안 띄우는 일이 잦으면 알림을 끊어 버려서 늘 띄운다
  if(/Chrome|Firefox/.test(navigator.userAgent)&&(await Promise.all((await wins()).filter(c=>c.visibilityState==='visible').map(c=>reading(c,d.g)))).includes(true))return;
  await registration.showNotification(d.title||'꿀렁카우',{body:d.body||'새 글이 왔습니다',tag:d.g||'chat',renotify:true,icon:'icon-192.png',data:{g:d.g},...d.g?{navigate:chat(d.g)}:{}});
})())});
// 잠든 화면은 말을 못 듣고 아이폰은 주소를 빼고 여는 일이 있어서, 갈 채팅방을 적어 두면 화면이 켜질 때 읽는다
addEventListener('notificationclick',e=>{e.notification.close();const g=e.notification.data?.g;e.waitUntil((async()=>{
  if(!g){const c=(await wins())[0];return c?c.focus():clients.openWindow('./')}
  await caches.open('go').then(c=>c.put('go',new Response(JSON.stringify({g,at:Date.now()})))).catch(console.error);
  const c=(await wins())[0]; if(!c)return clients.openWindow(chat(g));
  await c.focus().catch(console.error); c.postMessage({go:g});
})())});
// 사진 주소는 한 시간마다 바뀌지만 사진은 그대로라서, 길 이름으로 폰에 담아 두고 서버에서 다시 받지 않는다
addEventListener('fetch',e=>{const u=new URL(e.request.url); if(e.request.method!=='GET'||!/\.supabase\.co$/.test(u.host)||!/^\/storage\/v1\/object\/sign\/(photos|shared)\//.test(u.pathname))return;
  e.respondWith((async()=>{const k=u.origin+u.pathname, c=await caches.open('pics').catch(()=>null), had=await c?.match(k); if(had)return had;
    const r=await fetch(u.href,{mode:'cors',credentials:'omit'}); if(r.ok&&c)e.waitUntil(c.put(k,r.clone()).then(async()=>{const ks=await c.keys(); if(ks.length>600)await Promise.all(ks.slice(0,100).map(x=>c.delete(x)))}).catch(console.error));
    return r})())});
// 화면은 늘 새것을 먼저 받고, 인터넷이 없거나 5초 넘게 걸릴 때만 담아 둔 것을 연다
addEventListener('fetch',e=>{const q=e.request, u=new URL(q.url), page=q.mode==='navigate'&&u.origin+u.pathname===HOME; if(q.method!=='GET')return;
  if(page||q.url===CSS){const got=hold(page?HOME:CSS,q.url.split('#')[0]); e.waitUntil(got.catch(()=>{}));
    e.respondWith((async()=>{const had=await caches.match(page?HOME:CSS); if(!had)return got.catch(()=>fetch(q));
      return Promise.race([got.catch(()=>had),new Promise(r=>setTimeout(r,5000,had))])})())}
  else if(u.host==='cdn.jsdelivr.net'||u.host==='fonts.gstatic.com')e.respondWith((async()=>await caches.match(q.url)||hold(q.url).catch(()=>fetch(q)))());
});
