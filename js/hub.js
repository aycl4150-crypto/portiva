window.pvPushKey=''; // Yalnızca herkese açık VAPID anahtarı
(()=>{
const $=s=>document.querySelector(s),staff=!!$('#adminSection'),rider=!!$('#dash')&&!staff,shop=!staff&&!rider;
const api=staff?db:rider?client:supabaseClient;
async function rpc(op,a={}){const {error,data}=await api.rpc('pv_hub',{op,a});if(error)throw Error(error.message);return data}
const txt=(tr,en)=>shop&&shipLang==='en'?en:tr;
const el=(tag,value,parent)=>{const x=document.createElement(tag);x.textContent=value;parent.append(x);return x};
const css=el('style','',document.head);
css.textContent=`
#pvHub{background:#f5f8fb;color:#081d32;width:min(94%,670px);max-height:86dvh;border:0;padding:0;border-radius:20px;box-shadow:0 24px 90px #081d3240;font:15px/1.55 system-ui;text-align:left;margin:auto}
#pvHub::backdrop{background:#051a31a3}#pvHub>div{position:sticky;top:0;background:#081d32;color:white;display:flex;align-items:center;justify-content:space-between;padding:12px 20px;z-index:1}#pvHub strong{font-size:19px}
#pvHub section{padding:18px;overflow-wrap:anywhere}#pvHub article,#pvHub form{background:white;border:1px solid #dce5ec;border-radius:13px;padding:16px;margin-bottom:10px}
#pvHub small{display:block;color:#536a80;margin:4px 0}#pvHub p{white-space:pre-wrap;margin:6px 0}#pvHub button,.hubAction{background:#112f4c;color:white;padding:11px 14px;font:600 14px system-ui;border:0;cursor:pointer;border-radius:9px;margin:4px 5px 4px 0}
#pvHub button:disabled{opacity:.6}#pvHub input,#pvHub textarea{box-sizing:border-box;width:100%;padding:11px;color:#081d32;background:white;border:1px solid #cddbe6;border-radius:9px;font:16px system-ui;margin:8px 0}#pvHub textarea{min-height:90px}#pvHub article.unread{border-left:4px solid #ff531b}
#pvHub output{display:block;color:#913100}#pvHub header{background:none;color:inherit;font-weight:bold;margin:12px 0}
#dash>.hubAction{margin-bottom:15px}
.pm .pm-links .hubAction{background:transparent;color:inherit;margin:0;display:flex;align-items:center;gap:12px;width:100%;font:inherit;font-size:14px;font-weight:700;color:#31495f;text-align:left;padding:10px 13px}
.pm .pm-links .hubAction:hover{background:#f6f8fa}
.pm .pm-links .hubAction .pm-i{flex:none;width:24px;height:24px}
@media(max-width:820px){.pm .pm-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px}.pm .pm-links button,.pm .pm-links .hubAction,.pm .pm-links #shipLogout{box-sizing:border-box;width:100%;min-width:0;min-height:76px;height:100%;margin:0;padding:8px 4px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;text-align:center;font-size:12px;line-height:1.3}.pm .pm-links button .pm-i:not(.pm-i-chev){width:24px;height:24px;flex:none}.pm .pm-links button span{max-width:100%;overflow-wrap:normal}.pm .pm-links .pm-i-chev{display:none}}

`;
const dialog=el('dialog','',document.body);dialog.id='pvHub';dialog.dataset.noTranslate='';
const bar=el('div','',dialog),title=el('strong','',bar);
const btn=(p,s,fun)=>{const b=el('button',s,p);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fun(b)}catch(e){if(b.isConnected)el('output',e.message,b.parentNode)}finally{b.disabled=false}};return b};
btn(bar,'✕',()=>dialog.close()).ariaLabel='Kapat';
let turn=0;
function reset(){turn++;dialog.close();dialog.querySelector('section')?.remove()}
api.auth.onAuthStateChange?.((evt)=>{if(evt==='SIGNED_OUT'||evt==='SIGNED_IN')reset()});
const when=d=>new Date(d).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'});
const day=d=>new Date(d).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const input=(p,s,m=false)=>{const a=el(m?'textarea':'input','',p);a.placeholder=s;a.ariaLabel=s;a.maxLength=1500;return a};
const card=(p,a,b,c)=>{const box=el('article','',p);el('b',a,box);if(b)el('small',b,box);if(c)el('p',c,box);return box};
const menu=staff?{calendar:'Teslimat takvimi',tickets:'Destek talepleri',campaigns:'Kampanyalar',audit:'İşlem geçmişi'}:rider?{history:'Teslimat geçmişi',prefs:'Bildirim ayarları'}:{inbox:'Bildirim merkezi',coupons:'Kuponlarım',support:'Destek merkezi',prefs:'Veri tasarrufu'};
const english={inbox:'Notifications',coupons:'My coupons',support:'Support',prefs:'Data saver'};
const label=k=>txt(menu[k],english[k]);
const host=staff?$('[data-tab=settings]').parentNode:rider?$('#dash'):$('.pm-links');
for(const k of Object.keys(menu)){
 const b=btn(host,label(k),()=>open(k));b.className=staff?'nav-tab hubAction':'hubAction';b.dataset.noTranslate='';
 if(shop){
  const ns='http://www.w3.org/2000/svg';
  const paths={inbox:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',coupons:'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z M13 7v2m0 3v1m0 3v1',support:'M3 13v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-3M3 12h4v6H5a2 2 0 0 1-2-2z M21 12h-4v6h2a2 2 0 0 0 2-2z',prefs:'M3 9a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 15a5 5 0 0 1 6 0M12 19h.01'};
  const svg=document.createElementNS(ns,'svg');for(const [a,v] of Object.entries({class:'pm-i',viewBox:'0 0 24 24',stroke:'currentColor',fill:'none','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(a,v);
  const path=document.createElementNS(ns,'path');path.setAttribute('d',paths[k]);svg.append(path);b.replaceChildren(svg);const caption=el('span',label(k),b);
  host.insertBefore(b,$('#shipLogout'));new MutationObserver(()=>caption.textContent=label(k)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 }
 if(rider)host.insertBefore(b,$('#empty'));
}
async function open(k){
 reset();const t=turn;title.textContent=label(k);const root=el('section','',dialog);dialog.showModal();
 const again=()=>open(k);
 if(k==='prefs'){
  btn(root,txt('Veri tasarrufu','Data saver')+' · '+(localStorage.pvLite==='1'?txt('Açık','On'):txt('Kapalı','Off')),()=>{localStorage.pvLite=localStorage.pvLite==='1'?'0':'1';again()});
  el('p',txt('Veri tasarrufu otomatik kontrolleri dakikada bire indirir.','Data saver checks for updates once a minute.'),root);
  btn(root,txt('Push bildirimlerini aç','Enable push'),async()=>{
   if(!window.pvPushKey||!('PushManager'in window))throw Error(txt('Push kurulumu veya tarayıcı desteği gerekli.','Push setup or browser support required.'));
   if(await Notification.requestPermission()!=='granted')throw Error('Bildirim izni verilmedi.');
   await navigator.serviceWorker.register('pv-worker.js');const sw=await navigator.serviceWorker.ready;
   const sub=await sw.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:window.pvPushKey});
   await rpc('push',{...sub.toJSON(),rider});el('output',txt('Bildirimler açık','Enabled'),root);
  });
  btn(root,txt('Tüm cihazlarda bildirimleri kapat','Disable push on all devices'),async()=>{await rpc('off');el('output',txt('Bildirimler kapalı','Disabled'),root)});return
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
 if(k==='support'){
  const f=card(root,txt('Yeni destek talebi','New support request')),msg=input(f,txt('Sorununuzu açıklayın. Şifre veya teslimat kodu paylaşmayın.','Describe your issue. Never share passwords or codes.'),true);
  btn(f,txt('Gönder','Send'),async()=>{await rpc('ask',{text:msg.value});again()})
 }
 const wait=el('p','…',root);
 let rows;try{rows=await rpc(k)}catch(e){wait.textContent=e.message;return}
 if(t!==turn||!dialog.open)return;wait.remove();
 if(!rows.length)el('p',txt('Henüz kayıt yok.','No entries yet.'),root);
 if(k==='inbox'&&rows.some(x=>!x.seen))btn(root,txt('Okundu olarak işaretle','Mark as read'),async()=>{await rpc('seen');again()});
 if(k==='history'&&rows.length){const timed=rows.filter(r=>r.minutes!=null);card(root,'Son '+rows.length+' teslimat',timed.length?'Gönderimden teslimata ortalama '+Math.round(timed.reduce((s,r)=>s+Number(r.minutes),0)/timed.length)+' dakika':'')}
 for(const r of rows){
  if(k==='history'){card(root,r.request_no+' · '+r.delivery_port,when(r.delivered_at),r.minutes==null?'':r.minutes+' dk');continue}
  if(k==='coupons'){card(root,'%10 · '+({campaign:txt('Kampanya','Campaign'),welcome:txt('Hoş geldin','Welcome'),invite:txt('Referans','Referral')}[r.kind]||''),when(r.at),r.used?txt('Kullanıldı','Used'):txt('Kullanılabilir · Ödeme ekranında seçin','Available at checkout'));continue}
  const b=card(root,r.body.text,when(r.at),r.body.answer|| (k==='audit'?r.actor||'Sistem':k==='campaigns'?r.body.total+' kupon':null));
  if(k==='inbox'&&!r.seen)b.className='unread';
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
   if(r.rev===rev)return;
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
