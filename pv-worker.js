const roles={account:['PORTIVA','bildirim-merkezi/','customer'],rider:['PORTIVA Kurye','kurye.html','kurye'],admin:['PORTIVA Yönetim','admin.html','admin']};
const topics={
 quote:['Fiyat teklifin hazır. İncelemek için dokun.','Your quote is ready to review.'],
 addition:['Ek ürün teklifin hazır.','Your add-on quote is ready.'],
 delivered:['Siparişin teslim edildi.','Your order was delivered.'],
 transit:['Gönderin yola çıktı.','Your order is on its way.'],
 preparing:['Siparişin hazırlanıyor.','Your order is being prepared.'],
 created:['Talebini aldık.','Request received.'],review:['Talebin inceleniyor.','Your request is under review.'],
 support:['Destek talebinde yeni bir gelişme var.','Support ticket updated.'],
 delivery:['Teslimat planında bir güncelleme var.','Delivery plan updated.'],
 coupon:['Kuponlarında bir güncelleme var.','Your coupons have been updated.'],
 invite:['Davet ödülün onay bekliyor.','Referral reward pending.'],
 cancel:['Siparişin iptal edildi.','Order cancelled.'],refund:['İade durumun güncellendi.','Return updated.'],
 assignment:['Teslimat detaylarını kontrol et.','Check your delivery details.'],
 dispatch:['Yönetim ekibinden yeni mesajın var.','New message from dispatch.'],
 product_requests:['Sipariş hareketi var. Ayrıntıları incele.'],plan:['Teslimat değişikliği talebi var.'],
 extra:['Ek ürün talebini incele.'],ops:['Bekleyen bir işlem var.'],payment:['Demo ödeme tamamlandı.'],
 courier_message:['Kuryeden yeni bir mesaj var.'],test:['Cihaz bildirimleri açık.','Device notifications are on.'],
 update:['Bildirim merkezinde bir güncelleme var.','New notification.']
};
const roleOf=r=>Object.hasOwn(roles,r)?r:'account';
const langKey=new URL('pv-device-lang',self.registration.scope).href;
self.addEventListener('message',e=>{if(['en','tr'].includes(e.data?.pvLang))e.waitUntil(caches.open('pv-locale').then(c=>c.put(langKey,new Response(e.data.pvLang))))});
self.addEventListener('push',event=>{
 let data;try{data=event.data.json()}catch{data={role:event.data?.text()}}
 const role=roleOf(data?.role),[title,,icon]=roles[role];
 const id=/^[a-f0-9-]{36}$/i.test(data?.id)?data.id:'';
 event.waitUntil((async()=>{
  let lang;try{lang=await (await caches.match(langKey))?.text()}catch{}
  const en=role==='account'&&/^en/i.test(lang||self.navigator.language);
  const pair=Object.hasOwn(topics,data?.topic)?topics[data.topic]:topics.update;
  await self.registration.showNotification(title,{body:en&&pair[1]||pair[0],data:{role,id,en},tag:'portiva-'+role+'-'+id,
   icon:new URL('assets/portiva/'+icon+'/icon-192.png',self.location.href).href})
 })())
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const d=event.notification.data,role=roleOf(typeof d==='string'?d:d?.role);
 const url=new URL(role==='account'&&d?.en?'en/notifications/':roles[role][1],self.location.href);
 if(/^[a-f0-9-]{36}$/i.test(d?.id))url.searchParams.set('pv_event',d.id);
 event.waitUntil(clients.openWindow(url.href))
});
