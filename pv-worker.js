const profiles={
 account:['PORTIVA','Bildirim merkezinde yeni bir güncelleme var.','bildirim-merkezi/','customer'],
 rider:['PORTIVA Kurye','Teslimatlarında bir güncelleme var.','kurye.html','kurye'],
 admin:['PORTIVA Admin','Yönetim panelinde yeni bir bildirim var.','admin.html','admin']
};
self.addEventListener('push',event=>{
 const value=event.data?.text();
 const role=Object.hasOwn(profiles,value)?value:'account';
 const [title,body,,icon]=profiles[role];
 event.waitUntil(self.registration.showNotification(title,{body,data:role,tag:'portiva-'+role,
  icon:new URL('assets/portiva/'+icon+'/icon-192.png',self.location.href).href}))
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const role=event.notification.data;
 const path=Object.hasOwn(profiles,role)?profiles[role][2]:'hesabim/';
 event.waitUntil(clients.openWindow(new URL(path,self.location.href).href))
});
