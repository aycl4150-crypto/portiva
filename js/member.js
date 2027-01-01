// Shared account views. Keep callbacks scoped to the signed-in account and the current page.
window.pvMember=(()=>{
'use strict';
const staff=!!document.querySelector('#adminSection'), $=id=>document.getElementById(id);
const t=(tr,en)=>staff?tr:pmText(tr,en),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>staff?'':pmIcon(k),money=v=>trackMoney(+v);
const stamp=x=>x?new Date(x).toLocaleString(t('tr-TR','en-GB'),{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'}):'';
const button=(label,fn,cls='mb-main')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;return b};
const head=(ico,title,help='')=>`<div class="mb-heading"><i>${icon(ico)}</i><div><h2>${title}</h2>${help?'<p>'+help+'</p>':''}</div></div>`;
function focusAt(el){
 if(!el?.isConnected)return;
 el.tabIndex=-1;el.focus({preventScroll:true});
 if(staff)el.scrollIntoView({block:'nearest'});
 else window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-($('pageTop')?.offsetHeight||0)-16),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
const fail=()=>t('Bilgiler yüklenemedi. Bağlantını kontrol edip tekrar dene.','Could not load your data. Check your connection and try again.');
async function rpc(op,a={}){
 const {data,error}=await (staff?db:supabaseClient).rpc('pv_member',{op,a});
 if(error)throw Error(error.message);
 return data;
}
function dialog(title){
 const d=document.createElement('dialog');d.className='mb-dialog mb';d.dataset.noTranslate='';
 d.innerHTML=`<div class="mb-line"><h2>${esc(title)}</h2><button class="mb-plain" type="button" aria-label="${t('Kapat','Close')}">×</button></div>`;
 d.setAttribute('aria-label',title);d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()};
 document.body.append(d);d.showModal();return d;
}
function info(s){const d=dialog(t('Bilgilendirme','Notice'));const p=document.createElement('p');p.textContent=s;d.append(p,button(t('Tamam','OK'),()=>d.close()))}
let rewardTimer;
let who='',snapshot={},tick=0,last=0,pending=null,deviceState='',supportUpdate=null;
function badge(el,val,label){
 if(!el)return;
 let b=el.querySelector('.mb-count');
 if(!val){b?.remove();return}
 if(!b){b=document.createElement('i');b.className='mb-count';b.dataset.noTranslate='';el.append(b)}
 b.textContent=val===true?'':val>99?'99+':val;b.classList.toggle('mb-dot',val===true);b.setAttribute('aria-label',label);b.title=label;
}
function paintBadges(){
 if(staff||!shipAccountUser||shipAccountUser.id!==who)return;
 const m=shipAccountUser.user_metadata||{},s=snapshot,n=Object.values(s.orders||{}).filter(x=>['pay','quote','extra'].includes(x.next)).length;
 badge($('pvProfileBtn'),!(m.full_name||m.name||m.customer_name)||!(m.phone||m.phone_number||shipAccountUser.phone)||!m.portiva_vessel,t('Profil bilgilerini tamamla','Complete your profile'));
 badge($('pmListBtn'),n,t('İşlem bekleyen sipariş','Orders needing attention')+' · '+n);
 for(const [k,v,txt] of [['inbox',s.inbox,t('Okunmamış bildirim','Unread notifications')],['coupons',s.coupons,t('Kullanılabilir kupon','Available coupons')],['support',s.support,t('Yeni yanıt','New replies')],['prefs',deviceState==='blocked',t('Bildirim izni engellendi','Notifications blocked')]])
  badge(document.querySelector('[data-hub-key="'+k+'"]'),v,txt+(typeof v==='number'?' · '+v:''));
 const pts=document.querySelector('.crewAccount');
 if(pts&&s.points!=null)pts.textContent=t('Coin cüzdanım','Coin wallet')+' · '+s.points+' P →';
 if($('mbPending'))$('mbPending').textContent=s.pendingInvites??'—';
 if($('mbTotal'))$('mbTotal').textContent=s.invites==null?'—':s.invites+(s.pendingInvites||0);
 if($('mbInvites')&&s.invites!=null)$('mbInvites').textContent=s.invites;
}
function sync(force=false){
 if(staff)return;
 const u=shipAccountUser?.id;
 if(who!==u){
  ++tick;who=u;snapshot={};last=0;pending=null;deviceState='';
  document.querySelectorAll('.mb-dialog').forEach(d=>d.close());
  document.querySelectorAll('.mb-count').forEach(b=>b.remove());
 }
 if(!u)return;
 deviceState=window.Notification?.permission==='denied'?'blocked':'';
 paintBadges();
 if(!force&&Date.now()-last<3000)return;
 last=Date.now();const id=++tick;
 setTimeout(async()=>{
  if(id!==tick||u!==shipAccountUser?.id)return;
  try{
   const s=await rpc('summary');if(id!==tick||u!==shipAccountUser?.id)return;
   const update=JSON.stringify(s.orders)!==JSON.stringify(snapshot.orders);
   const changed=!!snapshot.orders&&s.supportChange!==snapshot.supportChange;
   snapshot=s;paintBadges();
   if(changed&&s.support)supportUpdate?.();
   if(update&&!pmLoading&&!$('pmOrderPane').hidden&&pmRows.length)pmDraw();
  }catch{if(id===tick)last=0}
 },0);
}
function profile(){
 if(staff)return;
 const user=shipAccountUser,meta=user?.user_metadata||{},f=$('pvProfileForm'),c=$('pvContactSettings'),security=$('pvSecuritySettings');
 const name=meta.full_name||meta.customer_name||meta.name||'',phone=String(meta.phone||meta.phone_number||user?.phone||''),email=user?.email||'';
 const row=(ico,title,value)=>`<div class="mb-row">${icon(ico)}<span>${title}</span><b>${esc(value||t('Eklenmedi','Not set'))}</b></div>`;
 if(!f.classList.contains('mb-prof')){
  f.classList.add('mb-prof');c.parentElement.classList.add('mb-prof');
  f.querySelector('.pfSection').insertAdjacentHTML('beforebegin','<div class="mb mb-summary" id="mbVessel"></div>');
  c.insertAdjacentHTML('beforebegin','<div class="mb mb-summary" id="mbContact"></div>');
  c.append(button('',()=>{const m=shipAccountUser.user_metadata||{};$('pvSettingsName').value=m.full_name||m.customer_name||m.name||'';$('pvSettingsPhone').value=m.phone||m.phone_number||shipAccountUser.phone||'';$('pvSettingsStatus').textContent='';c.classList.remove('mb-edit');profile()},'mb-soft'));
  f.querySelector('.pfFields').append(button('',()=>{profileUI.reset();profile()},'mb-soft mb-cancel'));
  security.insertAdjacentHTML('beforeend','<div class="mb-strength"><meter min="0" max="4" value="0"></meter><span aria-live="polite"></span></div><label class="mb-nonce" hidden><span></span><input autocomplete="one-time-code" inputmode="numeric" maxlength="12"></label>');
  for(const input of security.querySelectorAll('input[type=password]')){
   const btn=button('',()=>{input.type=input.type==='password'?'text':'password';btn.setAttribute('aria-pressed',String(input.type==='text'));btn.innerHTML=icon(input.type==='text'?'blind':'eye')},'mb-eye');
   input.parentNode.append(btn);
  }
  const logout=button('',async()=>{
   if(!confirm(t('Diğer tüm cihazlarda oturumu kapatmak istiyor musun?','Sign out on all other devices?')))return;
   const owner=shipAccountUser.id;logout.disabled=true;
   try{const {error}=await supabaseClient.auth.signOut({scope:'others'});if(error)throw error;
    if(owner===shipAccountUser?.id)$('pvSettingsStatus').textContent=t('Diğer oturumlar sonlandırıldı. Mevcut erişim süreleri dolana kadar açık kalabilirler.','Other sessions revoked. Existing access may last until tokens expire.')}
   catch{if(owner===shipAccountUser?.id)$('pvSettingsStatus').textContent=fail()}finally{logout.disabled=false}
  },'mb-soft mb-logout');
  security.parentNode.after(logout);
  security.oninput=()=>{
   const p=$('pvNewPassword').value,v=$('pvRepeatPassword').value;
   const n=p.length<8?0:1+Number(p.length>=12)+Number(/[A-ZÇĞİÖŞÜ]/.test(p)&&/[a-zçğıöşü]/.test(p))+Number(/\d/.test(p)&&/[^\w]/.test(p));
   security.querySelector('meter').value=n;
   security.querySelector('.mb-strength span').textContent=(p.length<8?t('En az 8 karakter kullan.','Use 8 or more characters.'):n<2?t('Zayıf','Weak'):n<4?t('Orta','Fair'):t('Güçlü','Strong'))+(v?' · '+(v===p?t('Şifreler eşleşti','Passwords match'):t('Şifreler farklı','Passwords differ')):'');
   security.querySelector('[type=submit]').disabled=p.length<8||v!==p;
  };
  security.onreset=()=>{for(const i of [$('pvNewPassword'),$('pvRepeatPassword')])i.type='password';
   for(const b of security.querySelectorAll('.mb-eye')){b.innerHTML=icon('eye');b.setAttribute('aria-pressed','false')}
   const nonce=security.querySelector('.mb-nonce');nonce.hidden=true;nonce.querySelector('input').required=false;queueMicrotask(security.oninput)};
 }
 f.querySelector('.pfCaption').innerHTML=`<h2>${esc(name||t('PORTIVA üyesi','PORTIVA member'))}</h2><p>${[meta.portiva_job,meta.portiva_vessel].filter(Boolean).map(esc).join(' · ')||t('Fotoğrafa dokunarak düzenle','Tap your photo to edit')}</p><div class="mb-verify">${user?.email_confirmed_at?icon('done')+t('E-posta doğrulandı','Email verified'):t('E-posta doğrulanmadı','Email unverified')}</div><small>${user?.created_at?t('Üyelik tarihi','Member since')+' · '+pmDate(user.created_at):''}</small>`;
 f.querySelector('.mb-verify').classList.toggle('mb-unverified',!user?.email_confirmed_at);
 $('pfFace').onclick=()=>{
  const d=dialog(t('Profil fotoğrafı','Profile photo'));
  if(pvAvatarValue){const im=new Image();im.src=pvAvatarValue;im.className='mb-avatar';im.alt='';d.append(im)}
  d.append(button(pvAvatarValue?t('Fotoğrafı değiştir','Change photo'):t('Fotoğraf ekle','Add photo'),()=>{d.close();$('pvAvatar').click()}));
  if(pvAvatarValue)d.append(button(t('Fotoğrafı kaldır','Remove photo'),()=>{d.close();$('pvAvatarRemove').click()},'mb-soft danger'));
  const hint=document.createElement('p');hint.textContent=t('JPG, PNG veya WebP · En fazla 5 MB','JPG, PNG or WebP · Up to 5 MB');d.append(hint)
 };
 for(const [dest,form,title,ico,rows,hint,initial] of [
  ['mbVessel',f,t('Görev ve gemi bilgileri','Occupation and vessel'),'ship',row('user',t('Görev','Rank'),meta.portiva_job)+row('ship',t('Gemi','Vessel'),meta.portiva_vessel)+row('hash','IMO',meta.portiva_imo),t('Gemi bilgilerin yeni taleplerde otomatik doldurulur.','New requests use your saved vessel details.'),'pvJob'],
  ['mbContact',c,t('İletişim bilgileri','Contact details'),'phone',row('user',t('Ad soyad','Full name'),name)+row('phone',t('Telefon','Phone'),phone?'••• ••• '+phone.slice(-4):'')+row('mail',t('E-posta','Email'),email.replace(/^(.).*@/,'$1•••@')),t('Teslimat ekibi bu numaradan sana ulaşabilir.','The delivery team can reach you on this number.'),'pvSettingsName']]){
  const el=$(dest);el.innerHTML=`<div class="mb-line">${head(ico,title)}</div><div class="mb-values">${rows}</div><p>${hint}</p>`;
  el.firstChild.append(button(t('Düzenle','Edit'),()=>{form.classList.add('mb-edit');$(initial).focus()},'mb-text'));
 }
 c.oninput=()=>{c.querySelector('[type=submit]').disabled=$('pvSettingsName').value.trim()===name&&$('pvSettingsPhone').value.trim()===phone};c.oninput();
 c.querySelector('.mb-soft').textContent=f.querySelector('.mb-cancel').textContent=t('Vazgeç','Cancel');
 for(const b of security.querySelectorAll('.mb-eye')){b.setAttribute('aria-label',t('Şifreyi göster veya gizle','Show or hide password'));b.innerHTML=icon(b.previousElementSibling.type==='text'?'blind':'eye')}
 security.oninput();
 security.querySelector('.mb-nonce span').textContent=t('E-postana gelen doğrulama kodu','Code sent to your email');
 c.parentNode.querySelector('.mb-logout').textContent=t('Diğer cihazlardan çıkış yap','Sign out on other devices');
}
function terms(){
 return '<details style="margin-top:12px;font-size:13px"><summary style="font-size:13px;cursor:pointer">'+t('Kampanya koşulları','Referral terms')+'</summary><p>'+t('Davet başına bir ödül kazanırsın. İndirim ve iadelerden sonra tek siparişte en az 1.000 TL ödenmiş olmalı. Teslimattan 24 saat sonra açık iptal veya iade talebi yoksa kuponun açılır. Tam iadede ya da tutar sınırın altına düştüğünde sonraki uygun sipariş beklenir. Açılmış kuponun sonradan geri alınmaz.','One reward per referral. A single order must have at least TRY 1,000 paid after discounts and refunds. The coupon unlocks 24 hours after delivery unless a return or cancellation is pending. A full refund or a balance below the threshold means waiting for the next eligible order. Unlocked coupons are retained.')+'</p></details>'
}
function referral(root,data){
 const code=data.code;
 if(!/^[A-F0-9]{10}$/.test(code))return;
 const url=new URL(t('kayit/','en/register/'),document.baseURI);url.searchParams.set('ref',code);
 const text=t('PORTIVA’ya davetimle katıl. E-postanı doğrula, %10 indirim kazan.','Join PORTIVA with my invite. Verify your email for 10% off.');
 root.classList.add('mb');
 root.innerHTML=`<div class="mb-ref"><div class="mb-kicker">PORTIVA · ${t('DAVET','INVITE')}</div><h2>${t('Bir arkadaşını davet et','Invite a friend')}</h2><p>${t('Arkadaşın e-postasını doğrulayınca %10 indirim kazanır. Senin %10 kuponun da ilk uygun teslimattan 24 saat sonra açılır.','Your friend gets 10% off after email verification. Your 10% coupon unlocks 24 hours after their first eligible delivery.')}</p><div class="mb-share"><button class="mb-code" type="button"><code>${code}</code>${icon('copy')}</button><button type="button">${t('Paylaş','Share')}</button><a target="_blank" rel="noopener noreferrer">WhatsApp</a></div><output role="status"></output></div><div class="mb-stats"><span>${t('Toplam davet','Total invites')} · <b id="mbTotal">${snapshot.invites==null?'—':snapshot.invites+(snapshot.pendingInvites||0)}</b></span><span>${t('Bekleyen','Pending')} · <b id="mbPending">${snapshot.pendingInvites??'—'}</b></span><span>${t('Başarılı davet','Successful invites')} · <b id="mbInvites">${snapshot.invites??'—'}</b></span><button type="button"><strong>${t('Kullanılabilir kupon','Available coupons')} · ${data.available}</strong> ${icon('chev')}</button></div>`;
 root.querySelector('.mb-ref').insertAdjacentHTML('beforeend',terms());
 const [copy,share,go]=root.querySelectorAll('button'),status=root.querySelector('output');
 root.querySelector('a').href='https://wa.me/?text='+encodeURIComponent(text+' '+url.href);
 const write=async val=>{try{await navigator.clipboard.writeText(val);status.textContent=t('Kopyalandı','Copied')}catch{status.textContent=val;window.getSelection()?.selectAllChildren(status)}};
 copy.onclick=()=>write(code);share.onclick=async()=>{if(!navigator.share)return write(url.href);try{await navigator.share({text,url:url.href})}catch(e){if(e.name!=='AbortError')await write(url.href)}};
 go.onclick=()=>pvHubPage.navigate('coupons',true);
}
async function order(no,mode='',coupon=''){
 const uid=shipAccountUser?.id,source=pvHubPage.page?.();
 try{
  const {data,error}=await supabaseClient.rpc('shipshop_my_orders');
  if(uid!==shipAccountUser?.id||source!==pvHubPage.page?.())return;
  if(error||!Array.isArray(data))throw Error();
  const row=data.find(x=>x.request_no===no);
  if(!row)return info(t('Bu sipariş artık hesabında görüntülenemiyor.','This order is no longer available.'));
  openRow(row,mode,coupon)
 }catch{if(uid===shipAccountUser?.id)info(fail())}
}
function openRow(r,mode='',coupon=''){
 pending={owner:shipAccountUser.id,no:r.request_no,mode,coupon,until:Date.now()+45000};
 window.pvRoute?.remember();showTracking();pmFromList=true;
 const old=$('trackingNumberLegacy');old.checked=!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(r.request_no);old.dispatchEvent(new Event('change'));
 $('trackingNumber').value=r.request_no;$('trackingPhone').value=r.phone;$('trackingForm').requestSubmit()
}
function matches(no){return pending?.owner===shipAccountUser?.id&&pending?.no===no&&pending?.until>Date.now()}
function useCoupon(no){if(!matches(no))return '';const c=pending.coupon;pending.coupon='';return c}
async function locate(no){
 if(!matches(no))return;
 const state=pending;
 if(window.pvPayLoading)await window.pvPayLoading;
 if(pending!==state||!matches(no)||currentShipShopOffer?.request_no!==no)return;
 pending=null;
 const sel={pay:'#shipDemoPayAction',extra:'.pvExtra',waiting:'.pvExtra',quote:'.track-decision',delivery:'.pm-route',review:'#pvReview',case:'#poRequests',support:'#shipConversation'}[state.mode];
 if(sel)requestAnimationFrame(()=>{if(currentShipShopOffer?.request_no===no&&$('trackingResult').getClientRects().length)focusAt($('trackingResult').querySelector(sel))})
}
async function repeat(no){
 const d=dialog(t('Ürünleri tekrar iste','Request these items again')),owner=shipAccountUser.id;
 const p=document.createElement('p');p.textContent=t('Ürünler mevcut sepetine eklenir. Eski fiyat, görsel ve hediyeler taşınmaz. Yeni talebin için güncel fiyat teklifi alırsın.','Items will be added to your cart for a new quote. Old prices, photos and gifts are excluded.');
 const ok=button(t('Sepetime ekle','Add to cart'),async()=>{
  ok.disabled=true;
  try{
   const items=await rpc('repeat',{order:no});if(owner!==shipAccountUser?.id||!d.open)return;
   if(!items.length||items.length+cart.length>60){p.textContent=t('Ürünler eklenemedi. Sepet en fazla 60 kalem alabilir.','Could not add products. Your cart holds up to 60 lines.');return}
   cart.push(...items.map(x=>({...x,photo:null})));updateCartCount();d.close();showCart();
  }catch{p.textContent=fail();ok.disabled=false}
 });d.append(p,ok)
}
function adminOrder(no){
 const row=requests.find(x=>x.request_no===no),tab=['new','review','quotes','orders','completed'].find(k=>row&&matchesTab(row,k));
 if(!tab)return info('Bu sipariş aktif listede bulunamadı.');
 $('pvHub').close();setActiveTab(tab);$('search').value=no;$('filter').value='';renderRequests()
}

function offers(data,apply){
 const list=Object.entries(data.orders).filter(([,r])=>['pay','quote'].includes(r.next)).sort((a,b)=>Date.parse(b[1].created)-Date.parse(a[1].created));
 if(!list.length){
  const d=dialog(t('Kuponun hesabında hazır','Your coupon is ready'));
  const p=document.createElement('p');p.textContent=t('Şu anda ödemeye hazır bir siparişin yok. Teklifini onayladıktan sonra ödeme adımında kuponunu seçebilirsin.','There are no orders ready for payment. Accept a quote to use your coupon during checkout.');
  d.append(p,button(t('Siparişlerime git','My orders'),()=>{d.close();showShipAccount()}),button(t('Yeni talep oluştur','New request'),()=>{d.close();showCategories()},'mb-soft'));return;
 }
 if(list.length===1)return order(list[0][0],'pay',apply);
 const d=dialog(t('Sipariş seç','Choose an order'));
 for(const [no,r] of list)d.append(button([no,r.vessel,r.port].join(' · '),()=>{d.close();order(no,'pay',apply)},'mb-soft'))
}
async function coupons({root,current,fromNotice}){
 const data=await rpc('coupons');if(!current())return;
 const available=data.list.filter(x=>!x.used),used=data.list.filter(x=>x.used);
 const saved=used.reduce((n,c)=>n+(c.validSaving?Number(c.discount):0),0);
 root.innerHTML=`<div class="mb-wallet"><div><span>${t('Kullanılabilir kupon','Available coupons')}</span><b>${available.length}</b></div><div><span>${t('Toplam kupon indirimi','Total savings')}</span><b>${money(saved)}</b></div>${icon('tag')}</div><div class="mb-tabs"></div><div class="mb-list"></div><div class="mb-card mb-line">${head('user',t('Davet et, %10 kazan','Invite friends, get 10% off'),t('Arkadaşın doğrulamada, sen ilk uygun teslimattan 24 saat sonra kazanırsın.','Your friend earns a coupon on verification. Yours unlocks 24 hours after their first eligible delivery.'))}</div>`;
 root.lastChild.append(button(t('Davet et','Invite'),()=>{
  pvOpenProfile();requestAnimationFrame(()=>{if(pvProfileActive)focusAt($('prProfile'))})
 },'mb-soft'));
 const tabs=root.querySelector('.mb-tabs'),list=root.querySelector('.mb-list');
 const groups=[[t('Kullanılabilir','Available'),available],[t('Kullanılmış','Used'),used]];
 if(data.pending?.length)groups.push([t('Bekleyen','Pending'),data.pending]);
 function draw(index){
  list.replaceChildren();[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  if(!groups[index][1].length){
   list.innerHTML=`<div class="mb-card">${head('tag',index?t('Henüz kupon kullanmadın','No used coupons'):t('Kullanılabilir kuponun yok','No available coupons'),index?t('Ödemen tamamlandığında kullandığın kupon burada görünür.','Used coupons appear after payment.'):t('Yeni kuponlarını burada göreceksin.','New coupons will appear here.'))}</div>`;
   return
  }
  for(const x of groups[index][1]){
   if(index===2){
    const card=document.createElement('div');card.className='mb-ticket welcome';
    const reason=x.held?t('Açık talep sonuçlandığında uygunluk yeniden kontrol edilecek.','Eligibility will be checked when the open request is resolved.'):x.due?t('Tahmini açılış · ','Estimated unlock · ')+stamp(x.due)+' (TR)':t('İlk uygun alışverişin teslim edilmesi bekleniyor.','Waiting for the first eligible delivery.');
    card.innerHTML='<div class="mb-stub"><b>'+t('%10','10%')+'</b></div><div class="mb-ticketbody"><h2>'+t('Davet ödülü','Referral reward')+'</h2><details><summary>'+t('Ödülün beklemede','Reward pending')+'</summary><p>'+reason+'</p></details>'+terms()+'</div>';
    list.append(card);continue
   }
   const kind=['welcome','invite'].includes(x.kind)?x.kind:'campaign';
   const label=kind==='welcome'?t('Hoş geldin','Welcome'):kind==='invite'?t('Arkadaş daveti','Referral'):t('Kampanya','Campaign');
   const card=document.createElement('div');card.className='mb-ticket '+(x.used?'used':kind);
   card.innerHTML=`<div class="mb-stub"><b>${t('%10','10%')}</b>${t('İNDİRİM','OFF')}</div><div class="mb-ticketbody"><h2>${label}</h2><p>${x.used?t('Kullanıldı','Used'):t('Hesabına eklendi','Added')} · ${stamp(x.used||x.at)}</p>${x.used?`<b>${x.validSaving?money(x.discount)+' '+t('indirim','saved'):t('Tasarrufa dahil edilmedi','Not counted in savings')}</b>`:''}<details><summary>${t('Kullanım koşulları','Terms')}</summary><p>${t('Tek kullanımlıktır. Her ödemede bir kupon geçerlidir. İndirim kalan ödeme tutarı üzerinden hesaplanır. Ödeme tamamlanana kadar kuponu kaldırabilirsin.','One coupon per payment, valid once. The discount applies to the outstanding balance. You can remove the coupon before payment.')}</p></details></div>`;
   if(x.used&&x.no)card.lastChild.append(button(x.no+' →',()=>order(x.no),'mb-text'));
   if(!x.used)card.lastChild.append(button(t('Kuponu kullan','Use coupon')+'  →',()=>offers(data,x.id)));
   list.append(card);
  }
 }
 groups.forEach(([name,rows],i)=>tabs.append(button(name+' · '+rows.length,()=>draw(i),'mb-tab')));draw(fromNotice==='pending'&&data.pending?.length?2:0)
 const due=Math.min(...(data.pending||[]).filter(x=>x.due&&!x.held).map(x=>Date.parse(x.due)-Date.now()));
 if(due>0&&due<=86400000){
  const timer=setTimeout(()=>{if(current()){sync(true);void page('coupons',{root,current,again:()=>pvHubPage.navigate('coupons')})}},due+1500);
  rewardTimer=timer
 }
}
async function device(){
 if(!window.Notification||!navigator.serviceWorker||!window.PushManager||!isSecureContext)return {state:'unsupported'};
 if(Notification.permission==='denied')return {state:'blocked'};
 if(Notification.permission!=='granted')return {state:'off'};
 const reg=await navigator.serviceWorker.getRegistration(new URL('pv-notify/account/',document.baseURI).href);
 const sub=await reg?.pushManager?.getSubscription();
 if(!sub)return {state:'off'};
 const {data,error}=await supabaseClient.rpc('pv_device_enabled',{p_role:'account',p_endpoint:sub.endpoint});
 if(error)throw error;return {state:data?'on':'off',endpoint:sub.endpoint}
}
function liteMode(){
 if(staff)return;
 const on=localStorage.pvLite==='1';document.documentElement.classList.toggle('mb-lite',on);
 if(on)for(const img of document.querySelectorAll('main img:not([loading])'))if(img.getBoundingClientRect().top>innerHeight||!img.getClientRects().length)img.loading='lazy';
}
async function settings({root,current,enablePush,again}){
 const prefs=await rpc('prefs');if(!current())return;
 const lite=localStorage.pvLite==='1';
 root.innerHTML=`<div class="mb-card">${head('ship',t('Veri kullanımı','Data usage'),t('Bağlantına uygun güncelleme sıklığını seç.','Choose how often we check for updates.'))}<div class="mb-options"><button type="button" aria-pressed="${!lite}">${t('Standart','Standard')}<small>${t('Sık güncelleme','Frequent updates')}</small></button><button type="button" aria-pressed="${lite}">${t('Veri tasarrufu','Data saver')}<small>${t('Dakikada bir','Every minute')}</small></button></div><p>${t('Tasarruf modunda sipariş güncellemeleri gecikebilir. Cihaz bildirimleri açık kalır.','Order updates may take longer in data saver mode. Device notifications stay enabled.')}</p></div>
 <div class="mb-card">${head('chat',t('Cihaz bildirimleri','Device notifications'))}<div id="mbDevice" aria-live="polite">${t('Cihaz kontrol ediliyor…','Checking this device…')}</div><output role="status"></output></div>
 <div class="mb-card">${head('tag',t('Bildirim tercihleri','Notification preferences'),t('Seçimlerin tüm müşteri cihazlarında geçerli. Bildirim Merkezi’nde tüm güncellemeleri görmeye devam edersin.','These settings apply to all customer devices. Your inbox still receives all updates.'))}<div id="mbPrefs"></div><output role="status"></output></div>
 <div class="mb-card">${head('user',t('Dil ve para birimi','Language and currency'))}<div class="mb-options"><button type="button" class="mb-tr" aria-pressed="${shipLang==='tr'}">Türkçe</button><button type="button" class="mb-en" aria-pressed="${shipLang==='en'}">English</button></div>${shipCurrencySelector()}</div>`;

 root.querySelectorAll('.mb-card:first-child button').forEach((b,i)=>b.onclick=()=>{
  localStorage.pvLite=String(i);liteMode();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 });
 root.querySelector('.mb-tr').onclick=()=>setShipLanguage('tr');root.querySelector('.mb-en').onclick=()=>setShipLanguage('en');shipRefreshPrices();
 const list=$('mbPrefs'),note=list.nextElementSibling;
 for(const [key,label] of [['orders',t('Sipariş durumu','Order status')],['quotes',t('Teklifler ve ek ürünler','Quotes and add-ons')],['payment',t('Ödeme ve iade','Payments and refunds')],['delivery',t('Teslimat','Delivery')],['support',t('Destek yanıtları','Support replies')],['rewards',t('Kuponlar ve puanlar','Coupons and points')],['campaigns',t('Kampanyalar','Promotions')]]){
  let on=prefs[key]??(key!=='campaigns');
  const b=button(label,async()=>{
   b.disabled=true;note.textContent='';
   try{await rpc('pref',{key,on:!on});on=!on;b.setAttribute('aria-checked',String(on));note.dataset.success='';note.textContent=t('Tercihin kaydedildi.','Preference saved.')}
   catch{delete note.dataset.success;note.textContent=t('Tercihin kaydedilemedi. Tekrar dene.','Not saved. Please try again.')}
   finally{b.disabled=false}
  },'mb-switch');b.setAttribute('role','switch');b.setAttribute('aria-checked',String(on));list.append(b)
 }
 const box=$('mbDevice'),feedback=box.nextElementSibling;
 async function check(){
  let d;
  try{d=await device()}catch{if(current()){box.textContent=fail();box.append(button(t('Tekrar dene','Retry'),check,'mb-soft'))}return}
  if(!current())return;
  const on=d.state==='on',blocked=d.state==='blocked',unsupported=d.state==='unsupported';
  box.innerHTML=`<span class="mb-state ${on?'ok':''}">${on?t('Bu cihazda açık','On for this device'):blocked?t('İzin engellendi','Permission blocked'):unsupported?t('Tarayıcı desteği gerekli','Browser support required'):t('Bu cihazda kapalı','Off for this device')}</span><p>${blocked?t('Cihaz veya tarayıcı ayarlarından PORTIVA için bildirimlere izin ver.','Allow notifications for PORTIVA in browser or device settings.'):unsupported?t('Desteklenen bir tarayıcı kullan. iPhone’da Safari’den Ana Ekrana Ekle’yi seçip uygulamayı simgesinden aç.','Use a supported browser. On iPhone add PORTIVA to your Home Screen in Safari and open it there.'):t('Siparişinle ilgili gelişmeleri uygulama kapalıyken de alabilirsin.','Get updates when the app is closed.')}</p><div class="mb-actions"></div>`;
  const actions=box.lastChild;
  function task(label,key,cls){
   actions.append(button(label,async()=>{
    if(key==='allOff'&&!confirm(t('Tüm müşteri cihazlarında bildirimler kapatılsın mı?','Disable alerts on all customer devices?')))return;
    actions.inert=true;feedback.textContent='';delete feedback.dataset.success;
    try{
     if(key==='on')await enablePush();else await rpc(key,{endpoint:d.endpoint});
     if(!current())return;
     feedback.dataset.success='';feedback.textContent=key==='test'?t('Test sıraya alındı. Bu cihazda normal bir PORTIVA bildirimi olarak görünecek.','Test queued. It will appear as a regular PORTIVA notification on this device.'):t('Cihaz ayarların güncellendi.','Device updated.');
     await check();sync(true)
    }catch(e){feedback.textContent=key==='on'?e.message:/60 saniye/.test(e.message)?t('Yeni test için bir dakika bekle.','Wait a minute before testing again.'):t('İşlem tamamlanamadı. Tekrar dene.','Please try again.')}
    finally{actions.inert=false}
   },cls))
  }
  if(on){task(t('Test bildirimi gönder','Send test notification'),'test');task(t('Bu cihazda kapat','Disable on this device'),'deviceOff','mb-soft')}
  else if(!blocked&&!unsupported)task(t('Bildirimleri aç','Enable notifications'),'on');
  else actions.append(button(t('Yeniden kontrol et','Check again'),check,'mb-soft'));
  task(t('Tüm cihazlarda kapat','Disable on all devices'),'allOff','mb-text')
 }
 await check()
}
async function compress(file){
 if(!file)return '';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)throw Error('photo');
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;await img.decode();const c=document.createElement('canvas');
  for(const side of [1280,960,640]){
   const scale=Math.min(1,side/Math.max(img.width,img.height));
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   for(const q of [.82,.65,.5]){const v=c.toDataURL('image/jpeg',q);if(v.length<345000&&v.startsWith('data:image/jpeg;base64,'))return v}
  }
  throw Error('photo')
 }catch{throw Error('photo')}finally{URL.revokeObjectURL(url)}
}

async function support({root,current,fromNotice}){
 const topics={orders:t('Sipariş ve teklif','Orders and quotes'),delivery:t('Teslimat','Delivery'),payment:t('Ödeme','Payment'),returns:t('İptal ve iade','Cancellations and returns'),rewards:t('Kupon ve puan','Coupons and points'),account:t('Hesap ve giriş','Account and login'),other:t('Diğer','Other')};
 const types={question:t('Soru','Question'),problem:t('Sorun bildir','Report an issue'),feedback:t('Öneri','Suggestion')};
 const states={new:t('Yanıt bekliyor','Pending'),review:t('İnceleniyor','Under review'),answered:t('Yanıtlandı','Answered'),need:t('Müşteri yanıtı bekleniyor','Waiting for customer'),resolved:t('Çözüldü','Resolved')};
 if(!staff)states.need=t('Yanıtın bekleniyor','Reply requested');
 const opts=obj=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');
 const pill=s=>`<span class="mb-state ${s==='resolved'||s==='answered'?'ok':s==='review'?'blue':''}">${states[s]||states.new}</span>`;
 const topicTitle=x=>x.body.subject||String(x.body.text||'').split('\n')[0].slice(0,105);
 const make=(tag,cls,html)=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el};
 const fset=(label,control)=>`<label>${label}${control}</label>`;
 const textArea=(caption,max=1500,min=1)=>fset(caption,`<textarea name="msg" rows="4" maxlength="${max}" ${min?'required minlength="'+min+'"':''}></textarea><small class="mb-counter">0 / ${max}</small>`);
 const bindArea=f=>{const msg=f.elements.msg;msg.oninput=()=>f.querySelector('.mb-counter').textContent=msg.value.length+' / '+msg.maxLength};
 const read=(offset=0)=>rpc(staff?'tickets':'support',{offset});
 let rows=[],more=false,orders={},turn=0,offset=0;
 const init=await read();if(!current())return;
 root.replaceChildren();orders=init.orders||{};
 const home=make('div','mb-home',''),conversation=make('div','mb-thread','');root.append(home,conversation);conversation.hidden=true;
 function apply(data,append=false){
  more=data.list.length>50;if(!append){rows=[];offset=0}offset+=Math.min(data.list.length,50);
  for(const row of data.list.slice(0,50))if(!rows.some(x=>x.id===row.id))rows.push(row);
  render();
 }
 function back(){
  ++turn;home.hidden=false;conversation.hidden=true;conversation.replaceChildren();render();focusAt(bar)
 }
 const feedback=(out,e)=>{out.textContent=/güncellendi/.test(e.message)?t('Yeni bir yanıt geldi. Yazışmayı tekrar aç.','A new update arrived. Reopen this conversation.'):
 /photo/.test(e.message)?t('En fazla 5 MB boyutunda JPG, PNG veya WebP seç.','Choose a JPG, PNG or WebP up to 5 MB.'):
 /sınırı/.test(e.message)?t('Biraz bekleyip tekrar dene.','Please wait before trying again.'):t('İşlem tamamlanamadı. Bilgilerini ve bağlantını kontrol et.','Could not complete the action. Check your details and connection.')};
 if(!staff){
  const links=make('div','mb-quick','');
  for(const [ico,label,fn] of [['package',t('Siparişi takip et','Track order'),()=>showShipAccount()],['tag',t('Kuponlarım','Coupons'),()=>pvHubPage.navigate('coupons',true)],['done',t('Puanlarım','My points'),()=>pvCrew.show()]]){
   const b=button(label,fn,'mb-short');b.insertAdjacentHTML('afterbegin',icon(ico));links.append(b)
  }
  home.append(links);
  const details=make('details','mb-card mb-compose',`<summary>${icon('plus')} ${t('Yeni destek talebi','New support request')} ${icon('down')}</summary>`);
  const form=make('form','mb-form',`<div class="mb-pair">${fset(t('Talep türü','Type'),'<select name="kind">'+opts(types)+'</select>')}${fset(t('Konu','Topic'),'<select name="topic">'+opts(topics)+'</select>')}</div>
   <div class="mb-guide"></div>
   ${fset(t('İlgili sipariş (isteğe bağlı)','Related order (optional)'),'<select name="order"><option value="">'+t('Sipariş seç','Choose order')+'</option>'+Object.entries(orders).sort((a,b)=>Date.parse(b[1].created)-Date.parse(a[1].created)).map(([no,r])=>`<option value="${esc(no)}">${esc(no+' · '+r.vessel+' / '+r.port)}</option>`).join('')+'</select>')}
   ${fset(t('Başlık','Subject'),'<input name="subject" minlength="3" maxlength="100" required>')}${textArea(t('Nasıl yardımcı olabiliriz?','How can we help?'),1500,5)}
   ${fset(t('Fotoğraf (isteğe bağlı)','Photo (optional)'),'<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG, WebP · 5 MB</small>')}
   <output role="status"></output><button type="submit">${t('Talebi gönder','Submit request')}</button>`);
  bindArea(form);details.append(form);home.append(details);
  const fields=form.elements,guide=form.querySelector('.mb-guide');
  function update(){
   const topic=fields.topic.value,no=fields.order.value;
   const tips={orders:t('Teklifini ve sipariş durumunu sipariş detayında görebilirsin.','Your quote and latest status are in order details.'),delivery:t('Teslimat planını sipariş detayından kontrol et.','Check your delivery schedule in order details.'),payment:t('Ödeme bilgilerini sipariş detayında bulabilirsin.','View payment information in order details.'),returns:t('İptal veya iade işlemini doğrudan sipariş detayından başlatabilirsin. Destek mesajı otomatik olarak talep oluşturmaz.','Start a cancellation or return in order details. A support message does not submit one.'),rewards:t('Kuponlarını ve PORTIVA puanlarını hesabından kontrol edebilirsin.','Check your coupons and PORTIVA points in your account.'),account:t('Şifreni veya doğrulama kodunu paylaşma.','Never share your password or verification code.')};
   guide.hidden=!tips[topic];guide.textContent=tips[topic]||'';
   if(['orders','delivery','returns','payment'].includes(topic))guide.append(button(no?t('Siparişi aç','Open order'):t('Siparişlerim','My orders'),()=>no?order(no,topic==='returns'?'case':topic==='delivery'?'delivery':topic==='payment'?'pay':''):showShipAccount(),'mb-text'))
  }
  fields.topic.onchange=fields.order.onchange=update;update();
  form.onsubmit=async e=>{
   e.preventDefault();if(form.inert)return;
   const out=form.querySelector('output');
   if(fields.subject.value.trim().length<3||fields.msg.value.trim().length<5){out.textContent=t('Başlık en az 3, mesaj en az 5 karakter olmalı.','Enter at least 3 characters for the subject and 5 for the message.');return}
   form.inert=true;out.textContent=t('Gönderiliyor…','Sending…');
   try{
    const photo=await compress(fields.photo.files[0]);if(!current())return;
    const id=await rpc('create',{type:fields.kind.value,topic:fields.topic.value,subject:fields.subject.value,text:fields.msg.value,order:fields.order.value,photo});
    if(!current())return;
    form.reset();fields.msg.oninput();update();details.open=false;out.textContent='';
    filter.value='';search.value='';void show(id,true);void read().then(data=>{if(current())apply(data)}).catch(()=>{})
   }catch(e){feedback(out,e)}finally{form.inert=false}
  };
 }
 const bar=make('div','mb-line mb-bar',`<h2>${staff?'Talepler':t('Taleplerim','My requests')}</h2><select aria-label="${t('Durum','Status')}"><option value="">${t('Tümü','All')}</option>${opts(states)}</select>`);
 const filter=bar.querySelector('select'),search=make('input','mb-search',''),list=make('div','mb-list','');
 search.type='search';search.placeholder=t('Talep no, sipariş veya konu ara','Search by ticket, order or subject');search.setAttribute('aria-label',search.placeholder);
 filter.onchange=search.oninput=render;
 home.append(bar,search,list);
 function render(){
  list.replaceChildren();const term=search.value.trim().toLocaleLowerCase('tr');
  search.hidden=!staff&&rows.length<4&&!term;
  for(const x of rows){
   const b=x.body;
   if(filter.value&&x.state!==filter.value||term&&![topicTitle(x),'PV-'+x.ticket_no,b.order,b.text,b.topic&&topics[b.topic],x.customer].join(' ').toLocaleLowerCase('tr').includes(term))continue;
   const item=button('',()=>show(x.id),'mb-ticketlink');
   item.innerHTML=`<div class="mb-line">${pill(x.state)}<small>PV-${esc(x.ticket_no)}</small></div><h3>${b.unread&&!staff?'<i class="mb-unread"></i>':''}${esc(topicTitle(x))}</h3><div class="mb-line"><small>${esc([x.customer,topics[b.topic],b.order,stamp(x.changed)].filter(Boolean).join(' · '))}</small>${staff?'→':icon('chev')}</div>`;
   list.append(item)
  }
  if(!list.childElementCount)list.append(make('div','mb-card',head('chat',t('Gösterilecek talep yok','No requests to show'),rows.length?t('Aramayı veya filtreyi değiştir.','Try another search or status.'):t('Destek yazışmaların burada görünecek.','Support conversations will appear here.'))));
  if(more)list.append(button(t('Daha fazla göster','Load more'),async e=>{const b=e.currentTarget;b.disabled=true;try{const data=await read(offset);if(current())apply(data,true)}catch{b.disabled=false;b.textContent=t('Tekrar dene','Try again')}},'mb-soft'))
 }
 async function show(id,sent=false){
  const n=++turn,valid=()=>current()&&turn===n;
  home.hidden=true;conversation.hidden=false;conversation.replaceChildren(button('← '+t('Tüm talepler','All requests'),back,'mb-text'));
  const box=make('div','mb-card',t('Yükleniyor…','Loading…'));conversation.append(box);
  let x;try{x=await rpc('detail',{id,admin:staff})}catch{if(valid()){box.textContent=fail();box.append(button(t('Yenile','Retry'),()=>show(id),'mb-soft'))}return}
  if(!valid())return;
  const b=x.body,done=x.state==='resolved',ref=rows.find(v=>v.id===id);
  if(!b.subject&&!b.order){
   const legacy=String(b.text||'').match(/(?:^|\n)(?:Sipariş|Order)\s+([A-Z0-9]{4}-[A-Z0-9]{4}|PV[A-Z0-9-]{7,38})(?:\n|$)/i);
   if(legacy)b.order=legacy[1].toUpperCase()
  }
  if(ref){ref.state=x.state;ref.body.unread=false}
  box.innerHTML=`${sent?'<p class="mb-success">'+t('Talebin alındı.','Request received.')+'</p>':''}<div class="mb-line">${pill(x.state)}<small>PV-${esc(x.ticket_no)}</small></div><h2>${esc(topicTitle(x))}</h2><p>${esc([ref?.customer,types[b.type],topics[b.topic]].filter(Boolean).join(' · '))}</p>`;
  if(b.order)box.append(button(t('Sipariş','Order')+' · '+b.order+' →',()=>staff?adminOrder(b.order):order(b.order),'mb-text'));
  const log=make('div','mb-log','');
  function bubble(agent,at,text,state){
   const el=make('div','mb-bubble'+(agent?' team':''),`<div class="mb-line"><b>${agent?t('PORTIVA Destek','PORTIVA Support'):staff?'Müşteri':t('Sen','You')}</b><small>${stamp(at)}</small></div><p>${esc(text||states[state])}</p>`);log.append(el);return el
  }
  const first=bubble(false,x.at,b.text);
  if(b.photo)first.append(button(t('Fotoğrafı aç','Open photo'),async e=>{
   const k=e.currentTarget;k.disabled=true;
   try{const jpg=await rpc('photo',{id,admin:staff});if(!valid())return;if(!jpg)throw Error();
    const d=dialog(t('Talep fotoğrafı','Attached photo'));const img=new Image();img.alt=t('Destek eki','Support attachment');img.src='data:image/jpeg;base64,'+jpg;d.append(img)
   }catch{k.textContent=t('Tekrar dene','Retry')}finally{k.disabled=false}
  },'mb-text'));
  if(b.answer)bubble(true,null,b.answer);
  for(const line of b.thread||[])bubble(line.agent,line.at,line.text,line.state);
  box.append(log);
  if(b.rating)box.append(make('div','mb-guide',`<b>${t('Destek değerlendirmesi','Support rating')} · ${esc(b.rating)} / 5</b><p>${esc(b.note)}</p>`));
  const actions=make('div','mb-actions',''),out=make('output','','');out.role='status';
  const send=async(op,params={})=>{
   if(box.inert||!valid())return;box.inert=true;out.textContent=t('Kaydediliyor…','Saving…');
   try{await rpc(op,{...params,id,admin:staff,version:x.version});if(!valid())return;
    void show(id);void read().then(data=>{if(current())apply(data)}).catch(()=>{});
    if(staff)void adminBadge()
   }catch(e){feedback(out,e)}finally{box.inert=false}
  };
  if(staff&&x.state==='new')actions.append(button('İncelemeye al',()=>send('review'),'mb-soft'));
  if(!done)actions.append(button(t('Çözüldü olarak işaretle','Mark resolved'),()=>{if(confirm(t('Bu talep çözüldü mü?','Has this issue been resolved?')))send('resolve')},'mb-soft'));
  box.append(actions);
  if(done&&!staff&&!b.rating){
   const rate=make('form','mb-form',`<h3>${t('Aldığın desteği değerlendir','Rate your support experience')}</h3><div class="mb-stars"></div>${textArea(t('Yorum (isteğe bağlı)','Comment (optional)'),500,0)}<button type="submit" disabled>${t('Değerlendir','Submit rating')}</button>`);
   let rating=0;const stars=rate.querySelector('.mb-stars');
   for(let i=1;i<=5;i++){
    const star=button('★',()=>{rating=i;rate.querySelector('[type=submit]').disabled=false;[...stars.children].forEach((s,j)=>s.setAttribute('aria-pressed',String(j<i)))},'mb-star');
    star.setAttribute('aria-label',i+' / 5');stars.append(star)
   }
   bindArea(rate);rate.onsubmit=e=>{e.preventDefault();send('rate',{rating,text:rate.elements.msg.value})};box.append(rate)
  }
  if(!done||!staff){
   const reply=make('form','mb-form',textArea(done?t('Hâlâ yardıma ihtiyacın var mı?','Still need help?'):t('Yanıtın','Your reply'))+(staff?'<label class="mb-check"><input type="checkbox" name="need"> Müşteriden bilgi iste</label>':'')+`<button type="submit">${done?t('Talebi yeniden aç','Reopen request'):t('Yanıt gönder','Send reply')}</button>`);
   bindArea(reply);reply.onsubmit=e=>{e.preventDefault();const text=reply.elements.msg.value.trim();if(text)send(done?'reopen':'message',{text,need:!!reply.elements.need?.checked});else out.textContent=t('Mesajını yaz.','Write your message.')};box.append(reply)
  }
  box.append(out);if(!staff)sync(true);focusAt(sent||log.children.length<=3?conversation:log.lastChild)
 }
 if(!staff){
  supportUpdate=async()=>{
   if(!current())return;
   try{
    const data=await read();
    if(!current())return;
    apply(data);
    if(!conversation.hidden&&!conversation.querySelector('.mb-incoming')){
     const updateButton=button(t('Yeni destek yanıtı · Taleplere dön','Support update · Back to requests'),()=>{filter.value='';search.value='';back()},'mb-soft mb-incoming');
     conversation.append(updateButton);
    }
   }catch{}
  };
 }
 if(fromNotice===true)filter.value='answered';
 apply(init);if(typeof fromNotice==='string')await show(fromNotice)
}
async function page(k,ctx){
 const {root,current,again}=ctx;root.classList.add('mb');root.setAttribute('aria-busy','true');root.innerHTML='<div class="mb-card pv-skeleton">'+t('Yükleniyor…','Loading…')+'</div>';
 try{await (k==='prefs'?settings:k==='coupons'?coupons:support)(ctx)}
 catch(e){if(current()){root.textContent=fail();root.append(button(t('Tekrar dene','Retry'),again,'mb-soft'))}}
 finally{if(current())root.removeAttribute('aria-busy')}
}
async function adminBadge(){
 if(document.hidden||$('adminSection').classList.contains('hidden'))return;
 const tool=document.querySelector('[data-tool="tickets"]');if(!tool)return;
 try{
  const n=await rpc('adminCount');if(!tool.isConnected||$('adminSection').classList.contains('hidden'))return;
  let badge=$('ops-tickets');if(!badge){badge=document.createElement('span');badge.className='nav-count';badge.id='ops-tickets';tool.append(badge)}
  badge.textContent=n||'';badge.hidden=!n;window.pvCenter?.groupBadges?.()
 }catch{}
}
if(staff){
 const refresh=async()=>{await adminBadge();setTimeout(refresh,localStorage.pvLite==='1'?60000:25000)};
 setTimeout(refresh,1500);new MutationObserver(()=>void adminBadge()).observe($('adminSection'),{attributes:true,attributeFilter:['class']})
}else{
 document.addEventListener('pv-ready',()=>{liteMode();profile();sync(true)});
 window.addEventListener('focus',()=>{if($('shipAccount').style.display==='block')sync()})
}
return {page,profile,referral,order,openRow,repeat,locate,useCoupon,sync,leave(){clearTimeout(rewardTimer);supportUpdate=null},extra:no=>snapshot.orders?.[no]||{}}
})();
