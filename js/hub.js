window.pvPushKey=window.pvPushKey||''; // Yalnızca herkese açık VAPID anahtarı
(()=>{
const $=s=>document.querySelector(s),staff=!!$('#adminSection'),rider=!!$('#dash')&&!staff,shop=!staff&&!rider;
const api=staff?db:rider?client:supabaseClient;
async function rpc(op,a={}){const {error,data}=await api.rpc('pv_hub',{op,a});if(error)throw Error(error.message);return data}
const txt=(tr,en)=>shop&&shipLang==='en'?en:tr;
const role=staff?'admin':rider?'rider':'account';
const appRoot=new URL('./',document.baseURI);
function problem(tr,en){throw Error(txt(tr,en))}
async function pushKey(){
 let key=window.pvPushKey?.trim();
 if(!key){
  let res;
  try{res=await fetch(new URL('/functions/v1/pv-push?public=1',window.PORTIVA.url),{cache:'no-store',signal:AbortSignal.timeout?.(12000)})}
  catch{problem('Bildirim servisine ulaşılamadı. Bağlantını kontrol et.','Cannot reach the notification service.')}
  if(!res.ok)problem('Bildirim servisi henüz yapılandırılmadı. Lütfen destek ekibine bildir.','Push is not configured yet. Please contact support.');
  key=(await res.json()).publicKey
 }
 try{
  const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  if(raw.length!==65||raw[0]!==4)throw Error();
  return raw
 }catch{problem('Bildirim sunucusunun anahtarı geçersiz.','Invalid notification server key.')}
}
async function enablePush(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 if(!isSecureContext)problem('Bildirimler için siteyi HTTPS üzerinden aç.','Open this site over HTTPS.');
 if(ios&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)
  problem('Safari’de Paylaş → Ana Ekrana Ekle seçeneğini kullan. Ardından PORTIVA’yı ana ekrandaki simgesinden aç.','Use Share → Add to Home Screen in Safari, then launch the app from its icon.');
 if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window))
  problem('Bu tarayıcı cihaz bildirimlerini desteklemiyor.','This browser does not support push notifications.');
 const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
 if(permission==='denied')problem('Cihaz veya tarayıcı ayarlarından PORTIVA için bildirim izni ver.','Allow notifications for PORTIVA in device or browser settings.');
 if(permission!=='granted')problem('Bildirim izni verilmedi. Hazır olduğunda tekrar dene.','Permission was not granted. Try again later.');
 const key=await pushKey();
 let reg;
 try{
  reg=await navigator.serviceWorker.register(new URL('pv-worker.js',appRoot),{scope:new URL('pv-notify/'+role+'/',appRoot),updateViaCache:'none'});
  if(reg.active?.state!=='activated')await new Promise((resolve,reject)=>{
   const worker=reg.active||reg.installing||reg.waiting;
   const timeout=setTimeout(reject,12000);
   const check=()=>{if(reg.active?.state==='activated'){clearTimeout(timeout);resolve()}};
   worker?.addEventListener('statechange',check);check()
  })
 }catch{problem('Bildirim bileşeni başlatılamadı. Sayfayı yenileyip tekrar dene.','Could not start notifications. Reload and try again.')}
 reg.active?.postMessage({pvLang:txt('tr','en')});let sub;
 try{
  sub=await reg.pushManager.getSubscription();
  const existing=sub?.options?.applicationServerKey;
  if(existing&&(existing.byteLength!==key.length||new Uint8Array(existing).some((v,i)=>key[i]!==v))){
   await sub.unsubscribe();sub=null
  }
  sub=sub||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
 }catch{problem('Cihaz bildirim servisine kaydolamadı. İzinleri ve bağlantını kontrol et.','Device subscription failed. Check permissions and connection.')}
 try{await rpc('push',{...sub.toJSON(),rider,role})}
 catch{problem('Abonelik hesabına kaydedilemedi. Tekrar giriş yapıp dene.','Could not save your subscription. Sign in again.')}
}
// Notification reminder. Check the signed-in account and this role's device registration.
(()=>{
 const dlg=document.createElement('dialog');
 dlg.id='pvInvite';dlg.dataset.noTranslate='';
 dlg.setAttribute('aria-labelledby','pvInviteTitle');dlg.setAttribute('aria-describedby','pvInviteCopy');
 dlg.innerHTML=`<div class="piArt" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 43q5-6 5-16a12 12 0 0 1 24 0q0 10 5 16zM27 49q5 8 10 0M32 12v3"/><circle cx="44" cy="19" r="7" fill="#ff651f" stroke="#0c2b46"/></svg></div><div class="piBody"><span>PORTIVA</span><h2 id="pvInviteTitle"></h2><p id="pvInviteCopy"></p><div role="status"></div><button type="button"></button><button type="button"></button></div>`;
 document.body.append(dlg);
 const style=document.createElement('style');document.head.append(style);
 style.textContent=`
 #pvInvite{box-sizing:border-box;margin:auto;padding:0;width:min(408px,calc(100% - 32px));max-height:88dvh;overflow:auto;border:none;background:white;border-radius:24px;box-shadow:0 22px 70px #031a3438;color:#092239;font:15px/1.5 system-ui;text-align:center}
 #pvInvite::backdrop{background:#031c34a6;backdrop-filter:blur(4px)}
 html:has(#pvInvite[open]){overflow:hidden}
 #pvInvite .piArt{height:108px;display:grid;place-items:center;background:repeating-radial-gradient(circle at center,transparent 0 42px,#fff1 43px 44px,transparent 45px 64px),linear-gradient(120deg,#071e33,#123e60)}
 #pvInvite svg{width:66px;height:66px;border-radius:50%;background:#0c2b46;box-shadow:0 0 0 1px #ffffff42}
 #pvInvite .piBody{padding:22px clamp(17px,5vw,30px) 13px}
 #pvInvite span{font:bold 11px system-ui;color:#b43d08;letter-spacing:1.6px}
 #pvInvite h2{font:750 23px/1.22 system-ui;letter-spacing:-.6px;color:#092239;text-wrap:balance;margin:8px 0 12px}
 #pvInvite p{font:15px/1.55 system-ui;color:#516576;margin:0 0 20px;text-wrap:pretty}
 #pvInvite button{display:block;box-sizing:border-box;width:100%;min-height:48px;border:0;border-radius:12px;cursor:pointer;padding:12px;margin:0;background:#09243c;color:white;font:650 15px/1.4 system-ui}
 #pvInvite button:last-child{background:white;color:#506477;margin-top:4px}
 #pvInvite button:hover{background:#163f60;color:white}
 #pvInvite button:last-child:hover{background:#eff4f8;color:#09243c}
 #pvInvite button:focus-visible{outline:3px solid #fc661e;outline-offset:2px}
 #pvInvite button:disabled{opacity:.65}
 #pvInvite [hidden]{display:none!important}
 #pvInvite [role=status]:not(:empty){margin:0 0 14px;color:#a23509;font-size:14px}
 @media(prefers-reduced-motion:no-preference){#pvInvite[open]{animation:piEnter .24s ease-out}@keyframes piEnter{from{opacity:0;transform:translateY(12px)}}}
 `;
 const [yes,later]=dlg.querySelectorAll('button'),status=dlg.querySelector('[role=status]');
 const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const install=()=>ios()&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
 const supported=()=>isSecureContext&&window.Notification&&navigator.serviceWorker&&window.PushManager;
 let owner='',checked=false,timer,seq=0,busy=false;
 function draw(){
  const guide=install(),blocked=!guide&&window.Notification?.permission==='denied';
  dlg.querySelector('span').textContent=staff?'PORTIVA ADMIN':rider?'PORTIVA KURYE':'PORTIVA';
  dlg.querySelector('h2').textContent=guide?txt('PORTIVA’yı ana ekrana ekle','Add PORTIVA to your Home Screen'):blocked?txt('Bildirim izni kapalı','Notifications are blocked'):staff?'Yeni taleplerden haberdar ol':rider?'Yeni teslimatları kaçırma':txt('Siparişinden haberdar ol','Stay updated on your order');
  dlg.querySelector('p').textContent=guide?txt('Safari’de Paylaş → Ana Ekrana Ekle’yi seç. Ardından uygulamayı simgesinden açıp bildirimlere izin ver.','In Safari, choose Share → Add to Home Screen. Open the app from its icon to allow notifications.'):blocked?txt(ios()?'Ayarlar → Bildirimler bölümünde bu uygulamayı seçip bildirimlere izin ver. Sonra buraya dön.':'Tarayıcının site ayarlarından PORTIVA için bildirimlere izin ver. Ardından tekrar dene.','Allow notifications for this app in device or browser settings, then return here.'):staff?'Yeni sipariş ve ek ürün talepleri geldiğinde bu cihazda bildirim al.':rider?'Sana yeni bir teslimat atandığında bu cihazda bildirim al.':txt('Fiyat teklifin hazır olduğunda ve siparişinin durumu değiştiğinde bu cihazda bildirim al.','Get notified on this device when your quote is ready or your order status changes.');
  yes.hidden=guide;yes.textContent=blocked?txt('İzni kontrol et','Check permission'):txt('Bildirimleri aç','Enable notifications');
  later.textContent=guide||blocked?txt('Kapat','Close'):txt('Şimdilik geç','Not now');
 }
 later.onclick=()=>dlg.close();
 dlg.oncancel=e=>{if(busy)e.preventDefault()};
 yes.onclick=async()=>{
  if(busy)return;
  const user=owner;
  busy=yes.disabled=later.disabled=true;
  status.textContent=txt('Kontrol ediliyor…','Checking…');
  try{
   await enablePush();
   if(user!==owner||!dlg.open)return;
   status.textContent='';dlg.querySelector('h2').textContent=txt('Bildirimler açık','Notifications enabled');
   dlg.querySelector('p').textContent=txt('Artık bu cihazda güncellemeleri alabilirsin.','You can now receive updates on this device.');
   yes.hidden=true;later.textContent=txt('Tamam','Done');setTimeout(()=>{if(user===owner)dlg.close()},1600)
  }catch(e){if(user===owner){draw();status.textContent=Notification.permission==='denied'?'':e.message}}
  finally{busy=yes.disabled=later.disabled=false}
 };
 function queue(){clearTimeout(timer);timer=setTimeout(check,800)}
 async function check(){
  if(document.hidden||checked||!owner||!dlg.showModal||!navigator.onLine)return;
  if(shop?(document.querySelector('#pvLoader')||shipAccountUser?.id!==owner):!$(staff?'#adminSection':'#dash').getClientRects().length)return;
  const id=++seq;
  try{
   if(!install()){
    if(!supported())return;
    if(Notification.permission==='granted'){
     const reg=await navigator.serviceWorker.getRegistration(new URL('pv-notify/'+role+'/',appRoot).href);
     if(reg){reg.active?.postMessage({pvLang:txt('tr','en')});void reg.update().catch(()=>{})}
     const sub=await reg?.pushManager?.getSubscription();
     if(sub){
      const {data,error}=await api.rpc('pv_device_enabled',{p_role:role,p_endpoint:sub.endpoint});
      if(error||data!==false)return;
     }
    }
   }
   if(seq!==id||document.hidden||checked)return;
   if(document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable=true]')){queue();return}
   draw();status.textContent='';dlg.showModal();checked=true;
  }catch{}
 }
 function session(s){
  const next=s?.user?.id||'';
  if(next!==owner){owner=next;checked=false;seq++;dlg.close()}
  if(owner&&!checked)queue()
 }
 api.auth.onAuthStateChange((event,s)=>session(s));
 api.auth.getSession().then(({data})=>session(data.session)).catch(()=>{});
 const target=$(staff?'#adminSection':rider?'#dash':'#shipMemberEmail');
 if(target)new MutationObserver(()=>{if(!checked)queue()}).observe(target,shop?{childList:true}:{attributes:true,attributeFilter:['hidden','class']});
 if(shop&&$('#pvLoader'))new MutationObserver((_,o)=>{if(!$('#pvLoader')){o.disconnect();queue()}}).observe(document.body,{childList:true});
 window.addEventListener('online',queue);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!checked)queue()});
})();
const el=(tag,value,parent)=>{const x=document.createElement(tag);x.textContent=value;parent.append(x);return x};
const css=el('style','',document.head);
css.textContent=`
#pvHub{background:#f5f8fb;color:#081d32;width:min(94%,670px);max-height:86dvh;border:0;padding:0;border-radius:20px;box-shadow:0 24px 90px #081d3240;font:15px/1.55 system-ui;text-align:left;margin:auto}
#pvHub::backdrop{background:#051a31a3}#pvHub>div{position:sticky;top:0;background:#081d32;color:white;display:flex;align-items:center;justify-content:space-between;padding:12px 20px;z-index:1}#pvHub strong{font-size:19px}
:is(#pvHub,#pvHubPage) section{padding:18px;overflow-wrap:anywhere}:is(#pvHub,#pvHubPage) article,:is(#pvHub,#pvHubPage) form{background:white;border:1px solid #dce5ec;border-radius:13px;padding:16px;margin-bottom:10px}
:is(#pvHub,#pvHubPage) small{display:block;color:#536a80;margin:4px 0}:is(#pvHub,#pvHubPage) p{white-space:pre-wrap;margin:6px 0}:is(#pvHub,#pvHubPage) button,.hubAction{background:#112f4c;color:white;padding:11px 14px;font:600 14px system-ui;border:0;cursor:pointer;border-radius:9px;margin:4px 5px 4px 0}
:is(#pvHub,#pvHubPage) button:disabled{opacity:.6}:is(#pvHub,#pvHubPage) input,:is(#pvHub,#pvHubPage) textarea{box-sizing:border-box;width:100%;padding:11px;color:#081d32;background:white;border:1px solid #cddbe6;border-radius:9px;font:16px system-ui;margin:8px 0}:is(#pvHub,#pvHubPage) textarea{min-height:90px}
:is(#pvHub,#pvHubPage) output{display:block;color:#913100}:is(#pvHub,#pvHubPage) header{background:none;color:inherit;font-weight:bold;margin:12px 0}
#dash>.hubAction{margin-bottom:15px}
#pvHub .pvDevicePrefs article>.pvSwitch{margin-left:12px;padding:8px 14px}
#pvHub .pvDevicePrefs article>.pvSwitch[aria-checked=true]{background:#087355}
#pvHub .pvDevicePrefs article>.pvOff{background:white;color:#17344c;box-shadow:inset 0 0 0 1px #cbd7e2}
#pvHub .pvDevicePrefs article>button:not(.pvSwitch){display:block;margin:10px 0 0;width:100%;white-space:normal}
#pvHub .pvDevicePrefs article>output:not(:empty){margin-top:12px;font-size:14px}
:is(#pvHub,#pvHubPage) output[data-success]{color:#087355}
.pm .pm-links .hubAction{background:transparent;color:inherit;margin:0;display:flex;align-items:center;gap:12px;width:100%;font:inherit;font-size:14px;font-weight:700;color:#31495f;text-align:left;padding:10px 13px}
.pm .pm-links .hubAction:hover{background:#f6f8fa}
.pm .pm-links .hubAction[aria-pressed=true]{background:#fff0e8;color:#c53d0d}
.pm .pm-links .hubAction[aria-pressed=true] svg{color:#e84b12}
#pvHubPage{min-width:0;color:#081d32;font-size:14px;line-height:1.55}
#pvHubPage[hidden]{display:none!important}
#pvHubPage h1{font-size:clamp(22px,2.3vw,30px);margin:0 0 18px;color:#081d32;letter-spacing:-.025em}
#pvHubPage section{padding:0;min-width:0}
#pvHubPage article{padding:20px;margin-bottom:12px;box-shadow:0 5px 18px #081d3205}
#pvHubPage article b{font-size:16px}
#pvHubPage textarea{min-height:110px}
#pvHubPage button{display:inline-flex;align-items:center;justify-content:center;min-height:43px;white-space:normal;max-width:100%}
#pvHubPage .hub-empty{padding:32px 18px;text-align:center;color:#536a80}
#pvHubPage .hub-empty svg{width:40px;height:40px;color:#678097;margin-bottom:12px}
#pvHubPage .hub-empty b{display:block;color:#102d48;margin-bottom:6px}
#pvHubPage .hub-empty p{margin:0}
@media(max-width:620px){#pvHubPage h1{margin-bottom:14px}#pvHubPage article{padding:16px}}

.pm .pm-links .hubAction .pm-i{flex:none;width:24px;height:24px}
@media(max-width:820px){.pm .pm-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px}.pm .pm-links button,.pm .pm-links .hubAction,.pm .pm-links #shipLogout{box-sizing:border-box;width:100%;min-width:0;min-height:76px;height:100%;margin:0;padding:8px 4px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;text-align:center;font-size:12px;line-height:1.3}.pm .pm-links button .pm-i:not(.pm-i-chev){width:24px;height:24px;flex:none}.pm .pm-links button span{max-width:100%;overflow-wrap:normal}.pm .pm-links .pm-i-chev{display:none}}

`;
const dialog=shop?null:el('dialog','',document.body);
if(dialog){dialog.id='pvHub';dialog.dataset.noTranslate=''}
const pane=shop?el('section','',$('.pm-space')):null;
if(pane){pane.id='pvHubPage';pane.hidden=true;pane.dataset.noTranslate='';pane.setAttribute('aria-labelledby','pvHubPageTitle')}
const surface=shop?pane:dialog,bar=shop?null:el('div','',dialog),title=el(shop?'h1':'strong','',bar||pane);
if(shop)title.id='pvHubPageTitle';
const btn=(p,s,fun)=>{const b=el('button',s,p);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fun(b)}catch(e){if(b.isConnected)el('output',e.message,b.parentNode)}finally{b.disabled=false}};return b};
if(bar)btn(bar,'✕',()=>dialog.close()).ariaLabel='Kapat';
let turn=0,activeKey='',activeOwner='',renderedLang='',bodyRoot=null;
let closeInbox;
function reset(){turn++;window.pvMember?.leave();closeInbox?.();closeInbox=null;dialog?.close();bodyRoot?.remove();bodyRoot=null}
if(!shop)api.auth.onAuthStateChange?.((evt)=>{if(evt==='SIGNED_OUT'||evt==='SIGNED_IN')reset()});
const when=d=>new Date(d).toLocaleString(txt('tr-TR','en-GB'),{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'});
const day=d=>new Date(d).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const input=(p,s,m=false)=>{const a=el(m?'textarea':'input','',p);a.placeholder=s;a.ariaLabel=s;a.maxLength=1500;return a};
const card=(p,a,b,c)=>{const box=el('article','',p);el('b',a,box);if(b)el('small',b,box);if(c)el('p',c,box);return box};
const menu=staff?{calendar:'Teslimat takvimi',tickets:'Destek talepleri',campaigns:'Kampanyalar',audit:'İşlem geçmişi',prefs:'Bildirim ayarları'}:rider?{history:'Teslimat geçmişi',prefs:'Bildirim ayarları'}:{inbox:'Bildirim Merkezi',coupons:'Kuponlarım',support:'Destek Merkezi',prefs:'Uygulama Ayarları'};
const english={inbox:'Notifications',coupons:'My coupons',support:'Support',prefs:'App settings'};
const label=k=>txt(menu[k],english[k]);
const routes={inbox:'bildirim-merkezi',coupons:'kuponlarim',support:'destek-merkezi',prefs:'veri-tasarrufu'};
const host=staff?$('[data-tab=settings]').parentNode:rider?$('#dash'):$('.pm-links');
for(const k of Object.keys(menu)){
 const b=btn(host,label(k),()=>shop?pvMenuClick(b,()=>navigate(k)):open(k));b.className=staff?'nav-tab hubAction':'hubAction';b.dataset.noTranslate='';if(staff)b.dataset.tool=k;
 if(shop){
  const ns='http://www.w3.org/2000/svg';
  const paths={inbox:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',coupons:'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z M13 7v2m0 3v1m0 3v1',support:'M3 13v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-3M3 12h4v6H5a2 2 0 0 1-2-2z M21 12h-4v6h2a2 2 0 0 0 2-2z',prefs:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'};
  const svg=document.createElementNS(ns,'svg');for(const [a,v] of Object.entries({class:'pm-i',viewBox:'0 0 24 24',stroke:'currentColor',fill:'none','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(a,v);
  const path=document.createElementNS(ns,'path');path.setAttribute('d',paths[k]);svg.append(path);b.replaceChildren(svg);const caption=el('span',label(k),b);
  b.dataset.hubKey=k;b.setAttribute('aria-controls','pvHubPage');b.setAttribute('aria-pressed','false');
  host.insertBefore(b,$('#shipLogout'));new MutationObserver(()=>caption.textContent=label(k)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 }
 if(rider)host.insertBefore(b,$('#empty'));
}
if(shop){
 const narrow=matchMedia('(max-width:820px)'),logout=$('#shipLogout'),crumb=$('#shipAuthMember .pm-crumb');
 const place=()=>{(narrow.matches?crumb:host).append(logout)};
 place();narrow.addEventListener('change',place);
}
function leave(){
 if(!shop||!activeKey)return;
 activeKey=activeOwner=renderedLang='';reset();pane.hidden=true;
 host.querySelectorAll('[data-hub-key]').forEach(b=>b.setAttribute('aria-pressed','false'));
}
function accountTab(){
 if(!shop||!activeKey)return false;
 if(!shipAccountUser||shipAccountUser.id!==activeOwner){leave();return false}
 for(const id of ['pvProfilePane','pmOrderPane','pmClaimPane'])pmBy(id).hidden=true;
 for(const id of ['pvProfileBtn','pmListBtn','pmLinkBtn'])pmBy(id).setAttribute('aria-pressed','false');
 host.querySelectorAll('[data-hub-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hubKey===activeKey)));
 pane.hidden=false;pmBy('pmHere').textContent=label(activeKey);
 if(renderedLang&&renderedLang!==shipLang){
  const k=activeKey,uid=activeOwner;renderedLang=shipLang;
  setTimeout(()=>{if(activeKey===k&&activeOwner===uid&&shipAccountUser?.id===uid&&pmBy('shipAccount').style.display==='block')void open(k)},0);
 }
 return true;
}
function navigate(k,fromNotice=false){
 if(!shop||!Object.hasOwn(routes,k))return;
 if(!shipAccountUser){leave();return showShipAccount()}
 window.pvOverview=false;hideAll();activeKey=k;activeOwner=shipAccountUser.id;pvProfileActive=false;pmBinding=false;
 pmBy('shipAccount').style.display='block';shipAuthMsg('');pmTab();
 window.scrollTo(0,0);void open(k,fromNotice);
 if(fromNotice)requestAnimationFrame(()=>{
  if(activeKey!==k||pane.hidden)return;
  title.tabIndex=-1;title.focus({preventScroll:true});
  if(matchMedia('(max-width:820px)').matches){
   const y=pane.getBoundingClientRect().top+scrollY-pmBy('pageTop').offsetHeight-18;
   window.scrollTo(0,Math.max(0,y));
  }
 });
}
if(shop)window.pvHubPage={
 leave,accountTab,navigate,
 page(){return activeKey&&shipAccountUser?.id===activeOwner?routes[activeKey]:null},
 restore(page){return navigate(Object.keys(routes).find(k=>routes[k]===page))}
};
async function supportPage(root,current,notice=false,fromNotice=false){
 const t=txt;
 if(notice)el('p',t('Talebin alındı. Yanıtı buradan takip edebilirsin.','Request received. Check here for a response.'),root).className='pvSuccess';
 const box=el('details','',root);box.className='pvNew';
 el('summary',t('Yeni talep oluştur','Create a request'),box);
 const f=el('form','',box);
 function field(tag,tr,en,limit){
  const l=el('label',t(tr,en),f),x=el(tag,'',l);
  if(limit)x.maxLength=limit;
  x.required=true;return x
 }
 const kind=field('select','Başvuru türü','Request type');
 const topic=field('select','Konu','Topic');
 for(const [x,pairs] of [[kind,[['Destek talebi','Support request'],['Şikayet','Complaint'],['Öneri','Suggestion']]],[topic,[['Konu seç','Choose a topic'],['Sipariş ve teklif','Order and quote'],['Teslimat','Delivery'],['Ödeme ve iade','Payment and refund'],['Hesap ve güvenlik','Account and security'],['Kuponlar','Coupons'],['Diğer','Other']]]]){
  pairs.forEach(([tr,en],i)=>x.add(new Option(t(tr,en),x===topic&&!i?'':t(tr,en))));
 }
 const order=field('input','Sipariş numarası (isteğe bağlı)','Order number (optional)',32);order.required=false;order.placeholder='K7M2-9R4A';
 const subject=field('input','Başlık','Subject',90);subject.placeholder=t('Sorunu kısaca özetle','Briefly summarize your issue');
 const msg=field('textarea','Açıklama','Description',1200);
 msg.placeholder=t('Ne oldu? Nasıl yardımcı olabiliriz?','What happened? How can we help?');
 el('small',t('Şifre, kart bilgisi veya teslimat kodu paylaşma.','Do not share passwords, card details or delivery codes.'),f);
 const status=el('output','',f),send=el('button',t('Talebi gönder','Submit request'),f);
 f.onsubmit=async e=>{
  e.preventDefault();if(send.disabled||!current())return;
  if(!subject.value.trim()||!msg.value.trim()){status.textContent=t('Başlık ve açıklama gir.','Enter a subject and description.');return}
  const text='['+kind.value+' · '+topic.value+'] '+subject.value.trim()+'\n'+(order.value.trim()?t('Sipariş ','Order ')+order.value.trim()+'\n':'')+msg.value.trim();
  send.disabled=true;f.inert=true;status.textContent=t('Gönderiliyor…','Submitting…');
  try{await rpc('ask',{text})}
  catch{send.disabled=false;f.inert=false;status.textContent=t('Gönderilemedi. Bağlantını kontrol edip tekrar dene.','Unable to submit. Check your connection and try again.');return}
  if(current()){root.replaceChildren();void supportPage(root,current,true);root.scrollIntoView({block:'center'})}
 };
 const list=el('div','',root);list.className='pvCases';
 el('h2',t('Taleplerim','My requests'),list);
 const filter=el('select','',list);filter.ariaLabel=t('Duruma göre filtrele','Filter by status');
 const labels=[t('Tümü','All'),t('Yanıt bekliyor','Awaiting reply'),t('Yanıtlandı','Answered')];
 const results=el('div','',list);
 async function load(){
  results.textContent=t('Talepler yükleniyor…','Loading requests…');filter.hidden=true;
  let rows;
  try{rows=await rpc('support')}catch{
   if(!current()||!list.isConnected)return;
   results.textContent=t('Talepler yüklenemedi. ','Could not load requests. ');btn(results,t('Tekrar dene','Retry'),load);return
  }
  if(!current()||!list.isConnected)return;
  const matches=(r,i)=>!i||i===(r.body.answer?2:1);
  labels.forEach((s,i)=>filter.add(new Option(s+' ('+rows.filter(r=>matches(r,i)).length+')',i)));
  filter.hidden=!rows.length;
  function paint(){
   results.replaceChildren();
   for(const r of rows.filter(r=>matches(r,+filter.value))){
    const d=el('details','',results),head=el('summary','',d),answered=!!r.body.answer;
    const raw=String(r.body.text||''),m=raw.match(/^\[([^\]\n]+)\] ([^\n]+)\n([\s\S]*)$/);
    const tag=el('span',labels[answered?2:1],head);tag.className=answered?'answered':'waiting';
    el('small',when(r.at),head);
    el('b',m?m[2]:raw.slice(0,70)+(raw.length>70?'…':''),head);
    if(m)el('small',m[1],head);
    if(r.id!=null)el('small',t('Talep no ','Request ID ')+r.id,d);
    el('p',m?m[3]:raw,d);
    if(answered){const a=el('div','',d);a.className='pvReply';el('b',t('PORTIVA yanıtı','PORTIVA response'),a);el('p',r.body.answer,a)}
   }
   if(!results.children.length)card(results,rows.length?t('Bu durumda talep yok.','No matching requests.'):t('Henüz talebin yok','No requests yet'),t('Başvurularını ve ekibimizin yanıtlarını burada görebilirsin.','Your requests and our responses appear here.'));
  }
  if(fromNotice&&rows.some(r=>r.body.answer))filter.value='2';
  filter.onchange=paint;paint();
  if(fromNotice&&results.children.length===1&&results.firstElementChild.matches('details'))results.firstElementChild.open=true;
 }
 await load()
}

async function open(k,fromNotice=false){
 if(shop&&(activeKey!==k||shipAccountUser?.id!==activeOwner))return;
 reset();const t=turn;title.textContent=label(k);
 const root=bodyRoot=el('section','',surface);
 if(shop){renderedLang=shipLang;pane.hidden=false}else dialog.showModal();
 const current=()=>t===turn&&root.isConnected&&(shop?activeKey===k&&shipAccountUser?.id===activeOwner:dialog.open);
 const again=()=>{if(current())return open(k)};
 if(window.pvMember&&((shop&&['prefs','coupons','support'].includes(k))||(staff&&k==='tickets')))return pvMember.page(k,{root,current,again,navigate,enablePush,fromNotice});
 if(shop&&k==='inbox'){
  closeInbox=pvInbox.mount({root,title,current,read:()=>rpc('inbox'),navigate});
  return;
 }
 if(k==='prefs'){
  if(shop)root.className='pvPrefs';
  if(!shop)root.className='pvDevicePrefs';
  const settings=shop?card(root,txt('Daha az veri kullan','Use less data')):card(root,'Veri tasarrufu');
  const lite=localStorage.pvLite==='1';
  const toggle=btn(settings,lite?txt('Açık','On'):txt('Kapalı','Off'),()=>{
   localStorage.pvLite=localStorage.pvLite==='1'?'0':'1';again();surface.querySelector('.pvSwitch')?.focus()
  });
  toggle.className='pvSwitch';toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(lite));toggle.ariaLabel=txt('Veri tasarrufu','Data saver');
  el('p',txt('Bu cihazda güncellemeleri dakikada bir kontrol ederiz. Yeni sipariş bilgileri biraz daha geç görünebilir.','We check for updates once a minute on this device. Order updates may appear a little later.'),settings);
  const notifications=shop?card(root,txt('Cihaz bildirimleri','Device notifications')):card(root,'Cihaz bildirimleri');
  el('p',staff?'Yeni sipariş ve ek ürün taleplerini bu cihazda takip et.':rider?'Yeni teslimatları bu cihazda bildirim olarak al.':txt('Siparişinle ilgili gelişmeleri bu cihazda bildirim olarak al.','Receive order updates on this device.'),notifications);
  const feedback=el('output','',notifications);
  btn(notifications,txt('Bu cihazda bildirimleri aç','Enable on this device'),async()=>{
   delete feedback.dataset.success;feedback.textContent=txt('Bildirimler ayarlanıyor…','Setting up notifications…');
   try{await enablePush();feedback.dataset.success='';feedback.textContent=txt('Bu cihazda bildirimler açıldı.','Notifications enabled on this device.')}
   catch(e){feedback.textContent=e.message}
  });
  btn(notifications,txt('Tüm cihazlarda kapat','Disable on all devices'),async()=>{
   if(!confirm(txt('Bu hesaba bağlı tüm cihazlarda bildirimler kapatılsın mı?','Turn off notifications on all devices for this account?')))return;
   try{await rpc('off')}catch{delete feedback.dataset.success;feedback.textContent=txt('Bildirimler kapatılamadı. Bağlantını kontrol edip tekrar dene.','Could not disable notifications. Please try again.');return}
   feedback.dataset.success='';feedback.textContent=txt('Tüm cihazlarda bildirimler kapatıldı.','Notifications disabled on all devices.')
  }).className='pvOff';notifications.append(feedback);return
 }
 if(k==='calendar'){
  const d=input(root,'Tarih');d.type='date';const list=el('div','',root);
  function paint(){list.replaceChildren();const rows=requests.filter(r=>r.delivery?.eta&&!['Teslim Edildi','Tamamlandı'].includes(r.status)&&(!d.value||day(r.delivery.eta)===d.value)).sort((a,b)=>Date.parse(a.delivery.eta)-Date.parse(b.delivery.eta));
   for(const r of rows)card(list,when(r.delivery.eta)+' · '+r.delivery_port,r.request_no+' · '+r.status,[r.vessel_name,r.delivery.courier].filter(Boolean).join(' · '));
   if(!rows.length)el('p','Planlanmış teslimat yok.',list)}
  d.onchange=paint;paint();return
 }
 if(k==='campaigns'){
  const f=card(root,'Tek kullanımlık %10 indirim','Hedefe * yazarsanız kurye kayıtları hariç tüm doğrulanmış hesaplara gönderilir.');
  const code=input(f,'Benzersiz kampanya kodu'),to=input(f,'E-posta veya *');
  btn(f,'Kupon tanımla',async()=>{if(!to.value.trim()||!confirm(to.value.trim()==='*'?'Tüm uygun hesaplara kupon verilsin mi?':to.value+' için onaylıyor musunuz?'))return;
   await rpc('campaign',{target:to.value.trim(),text:code.value.trim()});again()});
 }
 if(k==='support')return supportPage(root,current,false,fromNotice);
 const wait=el('p','…',root);
 let rows;try{rows=await rpc(k)}catch(e){wait.textContent=e.message;return}
 if(!current())return;wait.remove();
 if(!rows.length){
  if(shop){
   const empty=el('article','',root);empty.className='hub-empty';
   const labels={coupons:[txt('Henüz kupon yok','No coupons yet'),txt('Hesabına tanımlanan kuponları burada görebilirsin.','Coupons assigned to your account will appear here.')],support:[txt('Henüz destek talebi yok','No support requests yet'),txt('Oluşturduğun talepleri ve yanıtları burada takip edebilirsin.','Track your requests and responses here.')]};
   el('b',labels[k][0],empty);el('p',labels[k][1],empty);
  }else el('p','Henüz kayıt yok.',root);
 }
 if(k==='history'&&rows.length){const timed=rows.filter(r=>r.minutes!=null);card(root,'Son '+rows.length+' teslimat',timed.length?'Gönderimden teslimata ortalama '+Math.round(timed.reduce((s,r)=>s+Number(r.minutes),0)/timed.length)+' dakika':'')}
 for(const r of rows){
  if(k==='history'){card(root,r.request_no+' · '+r.delivery_port,when(r.delivered_at),r.minutes==null?'':r.minutes+' dk');continue}
  if(k==='coupons'){card(root,'%10 · '+({campaign:txt('Kampanya','Campaign'),welcome:txt('Hoş geldin','Welcome'),invite:txt('Referans','Referral')}[r.kind]||''),when(r.at),r.used?txt('Kullanıldı','Used'):txt('Kullanılabilir · Ödeme ekranında seçin','Available at checkout'));continue}
  const b=card(root,r.body.text,when(r.at),r.body.answer|| (k==='audit'?r.actor||'Sistem':k==='campaigns'?r.body.total+' kupon':null));
  if(['support','tickets'].includes(k))el('small',r.body.answer?txt('Yanıtlandı','Answered'):txt('Yanıt bekliyor','Pending'),b);
  if(k==='tickets'&&!r.body.answer){const reply=input(b,'Yanıt',true);btn(b,'Yanıtla',async()=>{await rpc('reply',{id:r.id,text:reply.value});again()})}
 }
}
if(!shop)return;
let owner='',rev=null,base='',busy=false,epoch=0,dirty=false,blocked=false;
const status=el('div','',$('#cartSection'));$('#cartSection').prepend(status);status.style.cssText='padding:12px;color:#103958';status.role='status';
const sig=()=>JSON.stringify(cart.map(({photo,...x})=>[x,photo&&[photo.name,photo.size,photo.lastModified]]));
const fileData=f=>new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(f)});
async function apply(r){
 const seq=epoch,start=sig();
 const items=await Promise.all(r.items.map(async x=>{
  if(!Number.isInteger(x.quantity)||x.quantity<1||typeof x.product_name!=='string')throw Error('Sepet verisi geçersiz');
  let photo=null;
  if(x.photo){if(!/^data:image\/(jpeg|png|webp);base64,/.test(x.photo))throw Error('Fotoğraf türü geçersiz');
   const blob=await (await fetch(x.photo)).blob();photo=new File([blob],'urun.'+blob.type.split('/')[1],{type:blob.type});validatePhoto(photo)}
  return {...x,photo}
 }));
 if(seq!==epoch||owner!==shipAccountUser?.id)return;
 if(start!==sig()||editItem||$('#checkoutSection').style.display==='block'){conflict(r);return}
 rev=r.rev;sessionStorage.setItem('pvRev:'+owner,String(rev));cart.splice(0,cart.length,...items);base=sig();dirty=blocked=false;updateCartCount();if($('#cartSection').style.display==='block')showCart();
 status.textContent=txt('Sepet güncel','Cart synced');
}
function conflict(r){
 blocked=true;status.textContent=txt('Sepetler farklı. Hangi sepet korunsun? ','Choose which cart to keep. ');
 btn(status,txt('Sunucudaki','Cloud'),async()=>{if(confirm(txt('Bu cihazdaki değişiklikler silinsin mi?','Discard local changes?')))await apply(r)}).className='hubAction';
 btn(status,txt('Bu cihazdaki','This device'),()=>{if(confirm(txt('Sunucudaki sepet değiştirilsin mi?','Replace cloud cart?'))){rev=r.rev;dirty=true;blocked=false;status.replaceChildren();sync()}}).className='hubAction'
}
async function sync(){
 if(!owner||owner!==shipAccountUser?.id||blocked||busy||document.hidden||!navigator.onLine)return;
 const seq=epoch;busy=true;
 try{
  if(rev===null||!dirty){
   if(rev!==null){const remote=await rpc('revision');if(seq!==epoch||remote===rev)return}
   const r=await rpc('cart');if(seq!==epoch)return;
   if(r.rev===rev&&!dirty)return;
   if(dirty&&r.rev>0&&sessionStorage.getItem('pvRev:'+owner)!==String(r.rev)){conflict(r);return}
   if(!dirty){if(!cart.length&&!r.items.length){rev=r.rev;return}await apply(r);return}
   rev=r.rev;
  }
  if(dirty){
   const saved=sig(),items=await Promise.all(cart.map(async x=>({...x,photo:x.photo?await fileData(x.photo):null})));
   if(seq!==epoch||owner!==shipAccountUser?.id)return;
   const result=await rpc('save',{rev,items});if(seq!==epoch)return;
   if(result===false){const r=await rpc('cart');if(seq===epoch)conflict(r);return}
   rev=result;sessionStorage.setItem('pvRev:'+owner,String(rev));base=saved;dirty=sig()!==base;if(dirty)setTimeout(sync,200);status.textContent=txt('Sepet kaydedildi','Cart saved');
  }
 }catch(e){if(seq===epoch)status.textContent=txt('Eşitleme bekliyor · ','Sync pending · ')+e.message}
 finally{if(seq===epoch)busy=false}
}
let delay;
window.pvCloud={
 start(){epoch++;owner=shipAccountUser?.id||'';rev=null;busy=blocked=false;status.replaceChildren();base='[]';dirty=!!cart.length;void sync()},
 changed(){if(!owner||owner!==shipAccountUser?.id)return;dirty=sig()!==base;clearTimeout(delay);delay=setTimeout(sync,450)}
};
window.addEventListener('online',sync);window.addEventListener('focus',sync);
function poll(){setTimeout(()=>{if(dirty||$('#cartSection').style.display==='block')sync();poll()},localStorage.pvLite==='1'?60000:18000)}poll()
})();
