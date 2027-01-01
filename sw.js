// 채팅 알림만 맡는다. 화면 파일은 붙잡아 두지 않는다
addEventListener('install',()=>skipWaiting());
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
