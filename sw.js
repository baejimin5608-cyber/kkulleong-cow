// 채팅 알림만 맡는다. 화면 파일은 붙잡아 두지 않는다
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
const wins=()=>clients.matchAll({type:'window',includeUncontrolled:true});
// 지금 그 채팅을 보고 있는지 화면에 묻는다
const reading=(c,g)=>new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=e=>r(e.data===true);setTimeout(r,500,false);c.postMessage({ask:g},[m.port2])});
addEventListener('push',e=>e.waitUntil((async()=>{
  let d={}; try{d=e.data.json()}catch{}
  // 애플은 알림을 안 띄우는 일이 잦으면 알림을 끊어 버려서 늘 띄운다
  if(/Chrome|Firefox/.test(navigator.userAgent)&&(await Promise.all((await wins()).filter(c=>c.visibilityState==='visible').map(c=>reading(c,d.g)))).includes(true))return;
  await registration.showNotification(d.title||'꿀렁카우',{body:d.body||'새 글이 왔습니다',tag:d.g||'chat',renotify:true,icon:'icon-192.png',data:{g:d.g}});
})()));
addEventListener('notificationclick',e=>{e.notification.close();const g=e.notification.data?.g;e.waitUntil((async()=>{
  const c=(await wins())[0]; if(c){c.postMessage({go:g});return c.focus()} return clients.openWindow('./#chat='+g)})())});
