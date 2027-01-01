// Customer inbox. Only PORTIVA's own event formats have a destination.
const pvInbox=(()=>{
 'use strict';
 const t=pmText,zone='Europe/Istanbul';
 const orderTypes=new Map([
  ['Ek ürün teklifin hazır',['offer','tag','Ek ürün teklifin hazır','Your add-on quote is ready']],
  ['Ödemen alındı',['order','done','Ödemen alındı','Payment received']],
  ['PORTIVA puanların kullanıma hazır',['order','done','PORTIVA puanların kullanıma hazır','Your PORTIVA points are ready']],
  ['Yeni',['order','package','Sipariş talebin alındı','Order request received']],
  ['İnceleniyor',['order','search','Talebin inceleniyor','Your request is under review']],
  ['Fiyatlandırıldı',['offer','tag','Fiyat teklifin hazır','Your quote is ready']],
  ['Teklif Kabul Edildi',['offer','done','Teklif onaylandı','Quote accepted']],
  ['Teklif Reddedildi',['offer','tag','Teklif reddedildi','Quote declined']],
  ['Ürün Hazırlanıyor',['order','package','Siparişin hazırlanıyor','Preparing your order']],
  ['Hazırlanıyor',['order','package','Siparişin hazırlanıyor','Preparing your order']],
  ['Teslimat Planlandı',['delivery','date','Teslimatın planlandı','Delivery scheduled']],
  ['Teslimat planı güncellendi',['delivery','date','Teslimat planın güncellendi','Delivery plan updated']],
  ['Gönderiye Çıktı',['delivery','ship','Siparişin yola çıktı','Your order is on its way']],
  ['Teslim Edildi',['delivered','done','Siparişin teslim edildi','Order delivered']],
  ['Tamamlandı',['delivered','done','Siparişin tamamlandı','Order complete']],
  ['İptal Edildi',['cancel','cancel','Siparişin iptal edildi','Order cancelled']],
  ['İade Edildi',['return','return','Siparişin iade edildi','Order returned']],
  ['Talebin sonuçlandı. Sipariş detayını incele.',['result','mail','Talebin sonuçlandı','Request reviewed']]
 ]);
 const icons={
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  cancel:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9l6 6m0-6-6 6',
  return:'M4 10a9 9 0 1 1 2 8 M4 4v6h6M12 8v4l3 2',
  checkAll:'M2 12l5 5L17 7m-5 8 2 2 8-9',
  ticket:'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6V5ZM14 5v2m0 4v2m0 4v2'
 };
 function add(host,tag,cls,text){
  const n=document.createElement(tag);n.className=cls;
  if(text!=null)n.textContent=text;
  host.append(n);return n;
 }
 function icon(host,key){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  for(const [name,val] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(name,val);
  const path=document.createElementNS(ns,'path');path.setAttribute('d',icons[key]||pmPaths[key]);
  svg.append(path);host.append(svg);
 }
 function action(host,cls,name,fn){
  const b=add(host,'button',cls,name);b.type='button';b.onclick=fn;return b;
 }
 function describe(body){
  const raw=String(body.text||'').trim();
  if(body.ticket&&/^[0-9a-f-]{36}$/i.test(body.ticket)){
   const en={resolved:'Support request resolved',review:'Support request under review',need:'Your reply is needed',answered:'Support request answered'};
   return {type:'support',symbol:'chat',heading:t(raw,en[body.state]||'Support update'),meta:'PV-'+body.number,target:'support',ticket:body.ticket,group:'support'}
  }
  if(body.reward==='pending')return {type:'coupon',symbol:'ticket',heading:t('Davetin kabul edildi','Your invite was accepted'),meta:t('İlk uygun teslimattan 24 saat sonra %10 kazan.','Get 10% off 24 hours after the first eligible delivery.'),target:'coupons',group:'coupon',ticket:'pending'};
  if(body.reward)return {type:'coupon',symbol:'ticket',heading:t('%10 indirim kuponun hazır','Your 10% coupon is ready'),meta:body.reward==='invite'?t('Arkadaş daveti','Referral'):t('Hoş geldin','Welcome'),target:'coupons',group:'coupon'};
  const m=raw.match(/^([A-Z0-9]{4}-[A-Z0-9]{4}|PV[A-Z0-9-]{7,38})\s*·\s*(.+)$/i);
  if(m){
   const no=m[1].toUpperCase(),status=m[2].trim();
   const [type,symbol,tr,en]=orderTypes.get(status)||['order','package',status,status];
   return {type,symbol,heading:t(tr,en),meta:t('Talep no','Request no.')+' · '+no,no,target:'order',
    group:['delivered','delivery'].includes(type)?'delivery':type==='offer'?'offer':'order'};
  }
  const coupon=raw.match(/^%(\d{1,3}) kupon\s*·\s*(.+)$/i);
  if(coupon)return {type:'coupon',symbol:'ticket',heading:t('%'+coupon[1]+' indirim kuponun hazır',coupon[1]+'% coupon added'),meta:coupon[2],target:'coupons',group:'coupon'};
  if(/^Destek talebin(?:iz)? yanıtlandı[.!]?$/iu.test(raw))
   return {type:'support',symbol:'chat',heading:t('Destek talebin yanıtlandı','Support request answered'),meta:t('Destek Merkezi','Support'),target:'support',group:'support'};
  return {type:'info',symbol:'bell',heading:raw||t('Hesap güncellemesi','Account update'),meta:String(body.answer||''),group:'info'};
 }
 function items(rows){
  const list=rows.filter(r=>r.id&&r.body&&typeof r.body==='object'&&!('rid' in r.body)).map(r=>({
   ...describe(r.body),ids:[r.id],seen:!!r.seen,at:r.at,date:new Date(r.at)
  })).sort((a,b)=>b.date-a.date);
  // Both triggers can fire in one transaction. Merge only these exact pairs.
  const results=new Map();
  for(const item of list)if(item.type==='cancel'||item.type==='return')results.set(item.no+'|'+item.at,item);
  return list.filter(item=>{
   if(item.type!=='result'||!item.at)return true;
   const other=results.get(item.no+'|'+item.at);if(!other)return true;
   other.ids.push(...item.ids);other.seen=other.seen&&item.seen;return false;
  });
 }
 function mount({root,title,current,read,navigate}){
  const pane=root.parentNode,lang=t('tr-TR','en-GB'),owner=shipAccountUser.id;
  const categories={all:t('Tüm türler','All types'),order:t('Siparişler','Orders'),offer:t('Teklifler','Quotes'),delivery:t('Teslimat','Delivery'),support:t('Destek','Support'),coupon:t('Kuponlar','Coupons'),info:t('Diğer','Other')};
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:zone});
  const date=new Intl.DateTimeFormat(lang,{day:'numeric',month:'long',year:'numeric',timeZone:zone});
  const clock=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone});
  const today=()=>day.format(Date.now());
  const valid=()=>current()&&shipAccountUser?.id===owner;
  let onlyUnread=false,group='all',list=[],loaded=false,signature='',loading=false,busy=false,revision=0,limit=20,timer;
  pane.classList.add('pvn-center');root.className='pvn';
  const mark=action(pane,'pvn-mark','',()=>visit(null));
  title.after(mark);mark.hidden=true;icon(mark,'checkAll');
  add(mark,'span','',t('Tümünü oku','Mark all read'));
  mark.title=t('Tüm bildirimleri okundu olarak işaretle','Mark all notifications as read');
  mark.setAttribute('aria-label',mark.title);
  const tools=add(root,'div','pvn-tools'),tabs=add(tools,'div','pvn-tabs');
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label',t('Okunma durumu','Read status'));
  const all=action(tabs,'pvn-tab',t('Tümü','All'),()=>filter(false));
  const unread=action(tabs,'pvn-tab',t('Okunmamış','Unread'),()=>filter(true));
  const count=add(unread,'span','pvn-count');
  const pick=add(tools,'label','pvn-pick'),select=add(pick,'select','pvn-select');
  select.setAttribute('aria-label',t('Bildirim türü','Notification type'));icon(pick,'down');
  select.onchange=()=>{group=select.value;filter(onlyUnread)};
  const status=add(root,'div','pvn-feedback');status.setAttribute('role','status');
  const feed=add(root,'div','pvn-feed');
  const more=action(root,'pvn-more',t('Daha fazla göster','Show more'),()=>{
   const pos=limit;limit+=20;paint();
   feed.querySelectorAll('.pvn-item')[pos]?.focus({preventScroll:true});
  });
  tools.hidden=more.hidden=true;
  function filter(mode){
   onlyUnread=mode;limit=20;status.replaceChildren();paint();
  }
  function empty(symbol,heading,note){
   const wrap=add(feed,'div','pvn-empty');icon(wrap,symbol);
   add(wrap,'strong','',heading);if(note)add(wrap,'p','',note);return wrap;
  }
  function paint(){
   const oldFocus=document.activeElement?.dataset?.eventId;
   const n=list.filter(x=>!x.seen).length;
   tools.hidden=!list.length;mark.hidden=n===0;mark.disabled=busy;
   all.setAttribute('aria-pressed',String(!onlyUnread));unread.setAttribute('aria-pressed',String(onlyUnread));
   count.textContent=n;count.hidden=!n;
   const types=new Set(list.map(x=>x.group));
   if(!types.has(group))group='all';
   select.replaceChildren();
   for(const k of Object.keys(categories))if(k==='all'||types.has(k))select.add(new Option(categories[k],k));
   select.value=group;pick.hidden=types.size<2;
   const rows=list.filter(x=>(!onlyUnread||!x.seen)&&(group==='all'||x.group===group));
   more.hidden=rows.length<=limit;feed.replaceChildren();
   if(!list.length){empty('bell',t('Henüz bildirimin yok','No notifications yet'),t('Siparişlerin ve hesabınla ilgili gelişmeleri burada görebilirsin.','Order and account updates will appear here.'));return}
   if(!rows.length){
    const box=group==='all'?empty('done',t('Tüm bildirimleri okudun','You’re all caught up')):empty('bell',t('Bu filtrede bildirim yok','No matching notifications'));
    action(box,'pvn-reset',t('Tüm bildirimleri göster','Show all notifications'),()=>{group='all';filter(false);all.focus()});return;
   }
   const now=today(),yesterday=day.format(Date.now()-86400000);
   let prev,section;
   for(const entry of rows.slice(0,limit)){
    const ok=Number.isFinite(+entry.date),key=ok?day.format(entry.date):'';
    if(key!==prev){
     const label=!ok?t('Önceki bildirimler','Earlier'):key===now?t('Bugün','Today'):key===yesterday?t('Dün','Yesterday'):date.format(entry.date);
     add(feed,'h2','pvn-day',label);
     section=add(feed,'ul','pvn-list');prev=key;
    }
    const li=add(section,'li',''),clickable=!!entry.target||!entry.seen;
    const row=clickable?action(li,'pvn-item','',()=>visit(entry,row)):add(li,'div','pvn-item');
    row.dataset.eventId=entry.ids[0];row.dataset.type=entry.type;
    if(!entry.seen)row.classList.add('unread');
    const tile=add(row,'span','pvn-icon');icon(tile,entry.symbol);
    const text=add(row,'span','pvn-copy');
    add(text,'strong','',entry.heading);
    const meta=add(text,'span','pvn-meta');
    if(entry.meta)add(meta,'span','pvn-code',entry.meta);
    if(ok){const stamp=add(meta,'time','',clock.format(entry.date));stamp.dateTime=entry.date.toISOString();stamp.title=date.format(entry.date)}
    if(clickable){
     const target=entry.target==='order'?t('Sipariş detayını aç','Open order details'):entry.target==='coupons'?t('Kuponlarımı aç','Open coupons'):entry.target==='support'?t('Destek yanıtlarını aç','Open support replies'):t('Okundu olarak işaretle','Mark as read');
     row.setAttribute('aria-label',[entry.seen?'':t('Okunmamış','Unread'),entry.heading,entry.meta,ok?clock.format(entry.date):'',target].filter(Boolean).join(', '));
     icon(row,entry.target?'chev':'check');row.title=target;
     if(entry.ids[0]===oldFocus)row.focus({preventScroll:true});
    }
   }
  }
  async function visit(item,row){
   if(busy||!valid())return;
   busy=true;revision++;mark.disabled=true;status.replaceChildren();
   const chosen=item?[item]:list;
   const ids=chosen.filter(x=>!x.seen).flatMap(x=>x.ids);
   const trigger=row||mark;trigger.setAttribute('aria-busy','true');
   let message='';
   try{
    if(ids.length){
     try{
      const {error,data}=await supabaseClient.rpc('pv_customer_seen',{p_ids:ids});
      if(error||data!==true)throw Error();
      for(const x of chosen)x.seen=true;window.pvMember?.sync(true);
     }catch{message=t('Okundu bilgisi kaydedilemedi. Lütfen tekrar dene.','Could not save read status. Please try again.')}
    }
    if(!valid())return;
    if(item?.target==='order'){
     // Use the signed-in customer's order list, never a phone or URL from notification text.
     const find=()=>pmRows.findIndex(o=>o.request_no===item.no&&o.phone);
     if(find()<0)await shipLoadOrders();
     if(!valid())return;
     const index=find();
     if(index>=0){pmOpenOrder(index);return}
     message=pmFailure?t('Sipariş bilgileri yüklenemedi. Tekrar dene.','Could not load this order. Try again.'):t('Bu sipariş artık hesabında görünmüyor.','This order is no longer in your account.');
    }else if(item?.target){navigate(item.target,item.ticket||true);return}
   }catch{message=t('Bildirim açılamadı. Lütfen tekrar dene.','Could not open this notification. Try again.')}
   finally{
    busy=false;trigger.removeAttribute('aria-busy');
    if(valid()){
     paint();status.textContent=message;
     if(message)status.scrollIntoView({block:'nearest'});
     if(!item&&mark.hidden)(onlyUnread?unread:all).focus({preventScroll:true});
    }
   }
  }
  async function refresh(){
   if(!valid()||loading||busy)return;
   const seq=revision;loading=true;
   if(!loaded){
    feed.replaceChildren();feed.setAttribute('aria-busy','true');
    status.textContent=t('Bildirimler yükleniyor…','Loading notifications…');
    for(let i=0;i<3;i++)add(feed,'div','pvn-skeleton');
   }
   try{
    const rows=await read();
    if(!valid()||seq!==revision)return;
    if(!Array.isArray(rows))throw Error();
    const next=today()+JSON.stringify(rows);
    if(loaded&&signature===next)return;
    if(!loaded)status.replaceChildren();
    list=items(rows);paint();loaded=true;signature=next;
    const id=window.pvPort?.takeEvent(),item=id&&list.find(v=>v.ids.includes(id));if(item?.target)void visit(item,null);
   }catch{
    if(!valid()||loaded||seq!==revision)return;
    status.replaceChildren();feed.replaceChildren();
    const box=empty('bell',t('Bildirimler yüklenemedi','Unable to load notifications'),t('Bağlantını kontrol edip tekrar dene.','Check your connection and try again.'));
    action(box,'pvn-reset',t('Tekrar dene','Retry'),refresh);
   }finally{loading=false;feed.removeAttribute('aria-busy')}
  }
  function wake(){
   clearTimeout(timer);
   if(!valid()||document.hidden)return;
   void refresh();timer=setTimeout(wake,localStorage.pvLite==='1'?60000:30000);
  }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake);
  wake();
  return ()=>{
   clearTimeout(timer);document.removeEventListener('visibilitychange',wake);
   window.removeEventListener('online',wake);mark.remove();pane.classList.remove('pvn-center');
  };
 }
 return {mount};
})();
