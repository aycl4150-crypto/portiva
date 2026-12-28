self.addEventListener('push',event=>{
 const rider=event.data?.text()==='rider';
 event.waitUntil(self.registration.showNotification(rider?'PORTIVA Kurye':'PORTIVA',{
  body:rider?'Yeni teslimat atandı.':'Bildirim merkezinde yeni bir güncelleme var.',
  data:rider?'kurye.html':'hesabim/',tag:rider?'delivery':'account',
  icon:rider?'assets/portiva/kurye/icon-192.png':'assets/portiva/customer/icon-192.png'
 }))
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.openWindow(new URL(event.notification.data==='kurye.html'?'kurye.html':'hesabim/',self.registration.scope).href))
});
