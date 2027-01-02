window.pvPort=(()=>{
 'use strict';
 const by=id=>document.getElementById(id),staff=!!by('adminSection'),rider=!!by('dash')&&!staff,shop=!staff&&!rider;
 const api=staff?db:rider?client:supabaseClient;
 const t=(tr,en)=>shop&&shipLang==='en'?en:tr;
 const create=(p,tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;p.append(e);return e};
 const button=(p,label,fn,cls='pvx-btn')=>{const b=create(p,'button',label,cls);b.type='button';b.onclick=fn;return b};
 if(!window.pvZoomGuard){
  const installed=matchMedia('(display-mode: standalone)');
  function mode(){document.documentElement.classList.toggle('pvx-app',!!(navigator.standalone||installed.matches||matchMedia('(display-mode: fullscreen)').matches))}
  mode();installed.addEventListener?.('change',mode);
  const gesture=e=>{
   if(!document.documentElement.classList.contains('pvx-app')||e.target.closest?.('.pw-stage,#pfCrop'))return;
   if(e.cancelable&&(e.touches?.length>1||e.type.startsWith('gesture')))e.preventDefault()
  };
  for(const name of ['gesturestart','gesturechange','touchmove'])document.addEventListener(name,gesture,{passive:false,capture:true});
 }
 const banner=create(document.body,'div','','pvx-network');banner.role='status';banner.hidden=true;
 let timer;
 function network(){
  clearTimeout(timer);if(shop)window.pvDraft?.flush();
  banner.hidden=false;banner.classList.toggle('pvx-online',navigator.onLine);
  banner.textContent=navigator.onLine?t('Bağlantı yeniden kuruldu','Back online'):t('Çevrimdışısın. Göndermek için bağlantıyı bekle.','Offline. Reconnect before submitting.');
  if(navigator.onLine)timer=setTimeout(()=>banner.hidden=true,3000)
 }
 addEventListener('offline',network);addEventListener('online',network);if(!navigator.onLine)network();
 if(shop)for(const [num,cls] of [['09','cat'],['10','prod']]){
  const im=new Image(),k='pvx-'+cls;document.documentElement.classList.add(k);
  im.onload=im.onerror=()=>document.documentElement.classList.remove(k);im.src='assets/ui/image-'+num+'.webp'
 }
 async function digest(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('')}
 async function attempt(payload,items,owner){
  const data={...payload,items:await Promise.all(payload.items.map(async({photo_path,...it},i)=>({...it,photo:items[i].photo?await digest(await items[i].photo.arrayBuffer()):null})))};
  const key='pv:order:'+await digest(new TextEncoder().encode(JSON.stringify([owner,data])));
  const get=()=>{
   const token=localStorage.getItem(key)||crypto.randomUUID();localStorage.setItem(key,token);
   return {token,finish(){try{if(localStorage.getItem(key)===token)localStorage.removeItem(key)}catch{}}}
  };
  return navigator.locks? navigator.locks.request(key,get):get()
 }
 let eventId=new URL(location.href).searchParams.get('pv_event');
 function takeEvent(){const id=eventId;eventId=null;return id}
 async function target(){
  const id=takeEvent();if(!id||!/^[a-f0-9-]{36}$/i.test(id))return;
  const {data}=await api.rpc('pv_push_target',{p_id:id});return data
 }
 async function plan(op,a={}){
  const {data,error}=await api.rpc('pv_plan',{op,a});if(error||!data)throw error||Error();return data
 }
 function modal(title){
  const dlg=create(document.body,'dialog','','pvx-modal');dlg.setAttribute('aria-label',title);
  const top=create(dlg,'div','','pvx-title');create(top,'h2',title);
  button(top,'×',()=>dlg.close(),'pvx-x').ariaLabel=t('Kapat','Close');
  dlg.onclose=()=>dlg.remove();dlg.showModal();return dlg
 }
 const date=d=>d?String(d).slice(0,10).split('-').reverse().join('.'):'—';
 const local=d=>d?new Date(Date.parse(d)+10800000).toISOString().slice(0,16):'';
 function describe(root,c,old=false){
  const line=create(root,'div','','pvx-plan');create(line,'small',old?t('Mevcut plan','Current plan'):t('Talep edilen','Requested'));
  create(line,'strong',old?c.old_port:c.port);create(line,'span',t('Varış · ','Arrival · ')+date(old?c.old_date:c.eta)+((old?c.old_at:c.at_local)?' · '+local(old?c.old_at:c.at_local).slice(11):''));
  const dep=old?c.old_dep:c.dep;if(dep)create(line,'span',t('Kalkış · ','Departure · ')+local(dep).replace('T',' ')+' TRT')
 }
 async function act(parent,fn){
  const err=parent.querySelector('.pvx-error')||create(parent,'p','','pvx-error');err.role='alert';err.textContent='';parent.inert=true;
  try{await fn()}catch{err.textContent=t('İşlem tamamlanamadı. Bağlantını, tarihleri ve güncel sipariş durumunu kontrol et.','Unable to complete. Check dates, connection and order status.')}
  finally{parent.inert=false}
 }
 async function customer(root,order){
  const route=root.querySelector('.pm-route'),no=order.request_no;
  if(!route||!shipAccountUser?.id)return;
  const area=create(route,'div','','pvx-route');area.dataset.noTranslate='';
  let s;
  try{s=await plan('get',{no})}catch{return}
  if(!area.isConnected||!s)return;
  if(s.arrival&&Number.isFinite(Date.parse(s.arrival))&&pmDetail?.data?.request_no===no){
   const arrival=new Date(s.arrival).toLocaleString(shipLang==='en'?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
   pmDetail.arrival47=arrival;
   const cell=route.querySelector('[data-eta47] dd');
   if(cell)cell.textContent=arrival+' UTC+3';
   const pay=by('arrival47');if(pay)pay.textContent=arrival;
  }
  const c=s.change;
  if(c?.state==='open'){
   describe(area,c);create(area,'small',t('Yönetici onayı bekleniyor. Mevcut planın geçerli.','Awaiting review. Your current plan remains active.'));
   button(area,t('Talebi geri çek','Withdraw request'),()=>act(area,async()=>{await plan('withdraw',{no,id:c.id});area.remove();customer(root,order)}),'pvx-soft');return
  }
  if(c?.state==='reject'||c?.state==='approve')create(area,'small',c.state==='reject'?t('Değişiklik onaylanmadı.','Change declined.'):t('Plan güncellendi.','Change approved.'));
  if(!s.allowed)return;
  button(area,t('Teslimat planını değiştir','Change delivery plan'),()=>{
   const dlg=modal(t('Teslimat değişikliği','Change delivery'));
   create(dlg,'p',t('Yeni planın PORTIVA onayından sonra geçerli olur.','Changes take effect after PORTIVA approval.'));
   const f=create(dlg,'form');
   function input(label,type,value,required=false){
    const row=create(f,'label',label),el=create(row,'input');el.type=type;el.value=value||'';el.required=required;return el
   }
   const port=input(t('Teslimat limanı','Port'),'text',order.delivery_port,true);port.maxLength=150;
   const eta=input(t('Varış tarihi ve saati (ETA) · Türkiye','Arrival (ETA) · Türkiye'),'datetime-local',local(s.arrival),true);eta.min=local(new Date().toISOString());
   if(order.eta_date&&!s.arrival)eta.parentElement.append(create(document.createDocumentFragment(),'small',t('Mevcut tarih · ','Current date · ')+date(order.eta_date)));
   const dep=input(t('Ayrılış · Türkiye saati','Departure · Türkiye time'),'datetime-local',local(s.dep),true);
   const stay=create(f,'p');stay.role='status';
   eta.oninput=dep.oninput=()=>{
    const delta=(Date.parse(dep.value+'+03:00')-Date.parse(eta.value+'+03:00'))/60000;
    dep.setCustomValidity(delta<=0?t('Ayrılış varıştan sonra olmalı.','Departure must follow arrival.'):'');
    stay.textContent=delta>0?t('Limanda kalış · ','Port stay · ')+Math.floor(delta/60)+t(' sa ',' h ')+delta%60+t(' dk',' min'):dep.validationMessage
   };eta.oninput();
   const note=input(t('Not (isteğe bağlı)','Note (optional)'),'text');note.maxLength=300;
   create(f,'button',t('Değişiklik talebi gönder','Request change'),'pvx-btn').type='submit';
   f.onsubmit=e=>{e.preventDefault();act(f,async()=>{
    await plan('ask',{no,port:port.value.trim(),eta:eta.value.slice(0,10),arrival:eta.value.slice(0,16)+':00+03:00',dep:dep.value?dep.value.slice(0,16)+':00+03:00':null,note:note.value.trim()});
    dlg.close();if(area.isConnected){area.remove();customer(root,order)}
   })}
  },'pvx-soft')
 }
 let tab,badge;
 async function plans(show){
  const dlg=show?modal('Teslimat değişiklikleri'):null;
  if(dlg)create(dlg,'div','','pvx-skel');
  try{
   const list=await plan('list');tab.hidden=false;badge.textContent=list.length;
   if(!dlg)return;
   dlg.querySelector('.pvx-skel').remove();
   if(!list.length)create(dlg,'p','Bekleyen değişiklik talebi yok.');
   for(const c of list){
    const box=create(dlg,'article');create(box,'strong',c.no+' · '+c.ship);describe(box,c,true);describe(box,c);
    if(c.note)create(box,'p',c.note);
    for(const [op,label] of [['approve','Planı onayla'],['reject','Reddet']])button(box,label,()=>act(box,async()=>{
     await plan(op,{id:c.id});box.replaceChildren();create(box,'p',op==='approve'?'Plan onaylandı.':'Talep reddedildi.');
     badge.textContent=Math.max(0,Number(badge.textContent)-1);void loadRequests()
    }),op==='reject'?'pvx-soft':'pvx-btn')
   }
  }catch{if(dlg){dlg.querySelector('.pvx-skel')?.remove();create(dlg,'p','Talepler yüklenemedi. Yetkini ve bağlantını kontrol et.')}}
 }
 async function admin(){
  if(!staff)return;
  if(!tab){
   tab=button(document.querySelector('.sidebar [data-tab=orders]').parentElement,'Teslimat değişiklikleri ',()=>plans(true),'nav-tab');tab.hidden=true;
   tab.textContent='';
   const icon=document.querySelector('.sidebar [data-tab=orders] svg')?.cloneNode(true);
   if(icon){icon.querySelector('path')?.setAttribute('d','M3 5h18v16H3zM7 3v5m10-5v5M3 11h18m-14 5h5');tab.append(icon)}
   create(tab,'span','Teslimat değişiklikleri');badge=create(tab,'span','','nav-count');
   setInterval(()=>{if(!document.hidden&&!by('adminSection').classList.contains('hidden')&&navigator.onLine)void plans(false)},90000)
  }
  void plans(false);if(!eventId)return;
  const d=await target();if(!d)return setActiveTab('notifications');
  if(d.source==='plan')return plans(true);
  if(d.source==='support')return document.querySelector('[data-tool=tickets]')?.click();
  if(d.source==='ops'||d.source==='courier_message')return setActiveTab(d.source==='ops'?'cases':'dispatch');
  const row=requests.find(r=>r.request_no===d.no),key=row&&['new','review','quotes','orders','completed'].find(k=>matchesTab(row,k));
  if(!key)return setActiveTab('notifications');
  expandedRequestIds.add(String(row.id));setActiveTab(key);by('search').value=row.request_no;by('filter').value='';await renderRequests()
 }
 async function openRider(){
  if(!rider||!eventId)return;
  const d=await target();if(!d)return;
  const job=jobs.find(x=>x.rid===d.rid);
  if(job)openJob(job);else if(!d.rid)document.querySelector('[title="Yönetim ekibiyle iletişim"]')?.click()
 }
 if(staff&&!by('adminSection').classList.contains('hidden'))void admin();
 if(rider&&!by('dash').hidden)void openRider();
 return {attempt,customer,admin,rider:openRider,takeEvent}
})();
