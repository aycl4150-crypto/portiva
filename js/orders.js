async function checkArrival(){
 const box=pmBy('upcoming'),id=shipAccountUser?.id;
 if(!id||!box)return;
 const {data,error}=await supabaseClient.rpc('pv_upcoming',{p_admin:false});
 if(error||id!==shipAccountUser?.id||!Array.isArray(data))return;
 const html=data.map(a=>'<div style="border-left:4px solid #ff531b;padding:14px;background:#fff5eb;border-radius:9px;margin:0 0 12px"><b>'+pmText('Yaklaşan teslimat','Upcoming delivery')+' · '+escapeHTML(a.no)+'</b><br>'+escapeHTML(a.port)+' · '+new Date(a.eta).toLocaleString(pmText('tr-TR','en-GB'))+'</div>').join('');
 if(box.last!==html){box.innerHTML=html;box.last=html}
}
async function shipLoadOrders(){
 void checkArrival();
 if(!shipAccountUser)return;
 const seq=++pmOrderSeq,owner=shipAccountUser.id;
 pmLoading=true;pmFailure=false;pmDraw();
 try{
  const {data,error}=await supabaseClient.rpc('shipshop_my_orders');
  if(seq!==pmOrderSeq||owner!==shipAccountUser?.id)return;
  if(error||!Array.isArray(data))throw error||new Error('orders');
  pmRows=data;window.pvMember?.sync();
 }catch(e){if(seq===pmOrderSeq&&!pmRows.length){pmFailure=true;}}
 finally{if(seq===pmOrderSeq){pmLoading=false;pmDraw()}}
}
function pmGroup(s){
 return ['İptal Edildi','İade Edildi'].includes(s)?'closed':['Teslim Edildi','Tamamlandı'].includes(s)?'done':s==='Fiyatlandırıldı'?'quote':'open';
}
function pmLabel(s){
 const tag=pmGroup(s),icon=tag==='closed'?'exit':s==='Teklif Reddedildi'?'tag':tag==='done'?'done':tag==='quote'?'tag':s==='Gönderiye Çıktı'?'package':'clock';
 const title=tag==='closed'?pmText(s,s==='İade Edildi'?'Returned':'Cancelled'):s==='Fiyatlandırıldı'?pmText('Teklif hazır','Quote ready'):shipUi(TRACK_STATUS[s]?.title||s||'Yeni');
 return `<span class="pm-pill pm-${tag} ${s==='Teklif Reddedildi'?'mb-declined':s==='Gönderiye Çıktı'?'mb-shipping':''}" data-no-translate>${pmIcon(icon)}${escapeHTML(title)}</span>`;
}
function pmDate(date){
 if(!date||!Number.isFinite(Date.parse(date)))return '—';
 return new Date(date).toLocaleDateString(pmText('tr-TR','en-GB'),{timeZone:'Europe/Istanbul',year:'numeric',month:'long',day:'numeric'});
}
function pmCode(code){
 const title=pmText('Talep numarasını kopyala','Copy request number');
 return `<span class="pm-code" data-no-translate><b>${escapeHTML(code)}</b><button type="button" onclick="pmCopy(this)" title="${title}" aria-label="${title}">${pmIcon('copy')}</button></span>`;
}
async function pmCopy(btn){
 const b=btn.previousElementSibling;
 try{
  await navigator.clipboard.writeText(b.textContent);btn.innerHTML=pmIcon('check');
  btn.classList.add('pm-copied');
  setTimeout(()=>{btn.innerHTML=pmIcon('copy');btn.classList.remove('pm-copied')},1600);
 }catch(e){
  const r=document.createRange();r.selectNodeContents(b);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);
 }
}
function pmCard(row,index){
 const t=pmText,x=window.pvMember?.extra(row.request_no)||{},group=pmGroup(row.status);
 const mode=(x.status===row.status&&x.next)||(group==='quote'?'quote':group==='done'?'review':['Gönderiye Çıktı','Teslimat Planlandı'].includes(row.status)?'delivery':'');
 const action=({pay:t('Ödemeye geç','Go to payment'),extra:t('Ek teklifi incele','Review add-on'),quote:t('Teklifi incele','Review quote'),case:t('Talebini incele','See request'),waiting:t('Ek talebi gör','View add-on'),delivery:t('Teslimatı takip et','Track delivery'),review:t('Teslimat ve değerlendirme','Delivery and review')})[mode]||t('Detayları gör','View details');
 const note=({pay:t('Teklifin onaylandı. Siparişin ödeme bekliyor.','Quote accepted. Payment is pending.'),extra:t('Ek ürün teklifin hazır. Kararını bekliyoruz.','Your add-on quote is ready for review.'),quote:t('Ürünleri ve fiyatları kontrol edip teklifini yanıtla.','Review products and prices, then respond.'),case:x.case==='return'?t('İade talebin inceleniyor.','Return under review.'):t('İptal talebin inceleniyor.','Cancellation under review.'),waiting:t('Ek ürünlerin için fiyat teklifi hazırlanıyor.','Your add-on quote is being prepared.')})[mode];
 const detail=[x.qty?t(x.qty+' adet',x.qty+' items'):'',x.eta&&group==='open'?t('Tahmini varış ','ETA ')+pmDate(x.eta):''].filter(Boolean).join(' · ');
 return `<article class="pm-paper mb-order mb">
  <div class="mb-line"><span class="pm-date">${pmIcon('date')}${pmDate(row.created_at)}</span>${pmLabel(row.status)}</div>
  <div class="mb-line mb-idline"><div>${t('Talep no','Request')} ${pmCode(row.request_no)}</div>${x.total!=null?'<b>'+trackMoney(x.total)+'</b>':''}</div>
  <div class="mb-ports"><i>${pmIcon('ship')}</i><div><h3>${escapeHTML(row.vessel_name||'—')} ${pmIcon('right')} ${escapeHTML(row.delivery_port||'—')}</h3>${detail?'<p>'+detail+'</p>':''}</div></div>
  ${note?'<div class="mb-guide">'+note+'</div>':''}
  <div class="mb-actions">${group==='done'?`<button type="button" class="mb-soft" data-again="${index}">${t('Tekrar iste','Order again')}</button>`:''}
  <button type="button" class="mb-open ${note?'mb-main':'mb-soft'}" data-mode="${mode}" data-index="${index}">${action} ${pmIcon('right')}</button></div></article>`;
}
pmBy('shipOrders').addEventListener('click',e=>{
 const card=e.target.closest('.mb-order');if(!card)return;
 const code=e.target.closest('.pm-code');if(code){if(!e.target.closest('button'))pmCopy(code.querySelector('button'));return}
 const again=e.target.closest('[data-again]');if(again)return pvMember.repeat(pmRows[again.dataset.again].request_no);
 const b=card.querySelector('.mb-open');pvMember.openRow(pmRows[b.dataset.index],b.dataset.mode)
});
function mbOrderPeriod(){
 let el=pmBy('mbPeriod');
 if(!el){el=document.createElement('select');el.id='mbPeriod';el.dataset.noTranslate='';el.onchange=()=>{pmLimit=8;pmDraw()};pmBy('pmFilters').before(el)}
 const lang=pmText('tr','en');
 if(el.lang!==lang){
  const v=el.value;el.lang=lang;el.parentElement.dataset.period=pmText('Sipariş dönemi','Order period');el.setAttribute('aria-label',pmText('Sipariş dönemi','Order period'));el.replaceChildren();
  el.add(new Option(pmText('Tüm tarihler','All dates'),''));
  for(const n of [30,90,180,365])el.add(new Option(pmText('Son '+n+' gün','Last '+n+' days'),String(n)));el.value=v;
 }
 return +el.value
}
function pmFold(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim()}
function pmDraw(){
 if(!shipAccountUser)return;
 const days=mbOrderPeriod(),t=pmText,term=pmFold(pmBy('pmSearch').value),rows=pmRows.map((r,i)=>({r,i,group:window.pvMember?.extra(r.request_no)?.next==='extra'?'quote':pmGroup(r.status)})).filter(({r})=>!days||Date.parse(r.created_at)>=Date.now()-days*86400000).filter(({r})=>!term||pmFold([r.vessel_name,r.delivery_port,r.request_no].join(' ')).includes(term)||pmFold(r.request_no).replace(/-/g,'').includes(term.replace(/[\s-]/g,'')));
 const keys={all:t('Tümü','All'),quote:t('Teklifler','Quotes'),open:t('Devam eden','In progress'),done:t('Teslim edilen','Delivered'),closed:t('İptal ve iade','Cancelled & returned')};
 const filters=pmBy('pmFilters');
 if(!filters.children.length)for(const key of Object.keys(keys)){
  const btn=document.createElement('button');btn.type='button';btn.dataset.pmFilter=key;
  btn.onclick=()=>{pmFilter=key;pmLimit=8;pmDraw();btn.scrollIntoView({inline:'nearest',block:'nearest'})};filters.append(btn);
 }
 for(const btn of filters.children){
  const key=btn.dataset.pmFilter,n=key==='all'?rows.length:rows.filter(r=>r.group===key).length;
  btn.setAttribute('aria-pressed',String(key===pmFilter));
  btn.innerHTML=keys[key]+' <span>'+(pmLoading?'…':n)+'</span>';
 }
 const match=rows.filter(r=>pmFilter==='all'||r.group===pmFilter),el=pmBy('shipOrders');
 pmBy('pmMore').hidden=pmLoading||match.length<=pmLimit;
 if(pmLoading&&pmRows.length)return;
 if(pmLoading){el.innerHTML='<div class="pm-wait pm-paper pv-skeleton">'+t('Siparişlerin yükleniyor…','Loading your orders…')+'</div>';return}
 if(match.length){el.innerHTML=match.slice(0,pmLimit).map(({r,i})=>pmCard(r,i)).join('');return}
 const none=!pmRows.length;
 let title,body,buttons;
 if(pmFailure){
  title=t('Siparişlerin yüklenemedi','Unable to load orders');body=t('Bağlantını kontrol edip tekrar dene.','Check your connection and try again.');
  buttons=`<button class="pm-btn pm-secondary" onclick="shipLoadOrders()">${t('Tekrar dene','Retry')}</button>`;
 }else if(none){
  title=t('Henüz siparişin yok','No orders yet');body=t('Yeni bir talep oluşturabilir veya misafir olarak verdiğin siparişi hesabına bağlayabilirsin.','Start a request or link an order you placed as a guest.');
  buttons=`<button class="pm-btn pm-secondary" onclick="pmSwitch(true)">${pmIcon('link')}${t('Sipariş bağla','Link order')}</button>`;
 }else{
  title=t('Eşleşen sipariş yok','No matching orders');body=t('Başka bir gemi, liman veya talep numarası ile arayabilirsin.','Try another vessel, port or request number.');
  buttons=`<button class="pm-btn pm-secondary" onclick="pmClearFilters();pmDraw()">${t('Tümünü göster','Show all orders')}</button>`;
 }
 el.innerHTML=`<div class="pm-paper pm-empty"><div class="pm-box"></div><h2>${title}</h2><p>${body}</p>${buttons}</div>`;
}
function pmOpenOrder(i){
 const order=pmRows[i];if(!order)return;window.pvRoute?.remember();
 showTracking();pmFromList=true;
 pmBy('trackingNumberLegacy').checked=!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(order.request_no||'');pmBy('trackingNumberLegacy').dispatchEvent(new Event('change'));pmBy('trackingNumber').value=order.request_no||'';pmBy('trackingPhone').value=order.phone||'';
 pmBy('trackingForm').requestSubmit();
}
function pvAuthError(error){
 const code=error?.code||'', msg=error?.message||'';
 if(code==='user_banned'||/banned/i.test(msg))return pmText('Hesabın askıya alındı. PORTIVA destek ekibiyle iletişime geç.','Account suspended. Contact PORTIVA support.');
 if(code==='email_not_confirmed'||/email not confirmed/i.test(msg))return pmText('E-posta adresin henüz doğrulanmadı. Lütfen gelen kutunu kontrol et.','Your email address is not verified yet. Please check your inbox.');
 if(code==='invalid_credentials'||/invalid login credentials/i.test(msg))return pmText('E-posta adresin veya şifren hatalı.','Your email address or password is incorrect.');
 if(error?.status===429||/rate.limit|too many|security purposes/i.test(msg))return pmText('Çok fazla deneme yaptın. Lütfen biraz bekleyip tekrar dene.','Too many attempts. Please wait and try again.');
 if(/fetch|network|connection|bağlantı/i.test(msg))return pmText('Şu anda bağlantı kurulamıyor. Lütfen tekrar dene.','Unable to connect. Please try again.');
 if(code==='weak_password')return pmText('Daha güçlü bir şifre seç.','Choose a stronger password.');
 if(code==='user_already_exists'||code==='email_exists')return pmText('Bu e-posta ile kayıt tamamlanamadı. Giriş yapmayı dene.','Registration could not be completed. Try signing in.');
 return pmText('İşlem tamamlanamadı. Lütfen bilgilerini kontrol edip tekrar dene.','Unable to complete the action. Check your details and try again.');
}
function pvShowResend(){const b=pmBy('pvResend');b.textContent=pmText('Doğrulama e-postasını tekrar gönder','Resend verification email');b.hidden=false;}
let pvResendUntil=0;
async function pvResendVerification(){
 const b=pmBy('pvResend'),email=pmBy('shipEmail');
 if(!email.reportValidity())return;
 if(Date.now()<pvResendUntil){shipAuthMsg(pmText('Tekrar göndermek için 60 saniye bekle.','Wait 60 seconds before resending.'),true);pvShowResend();return;}
 b.disabled=true;
 try{const {error}=await supabaseClient.auth.resend({type:'signup',email:email.value.trim(),options:pvEmailOptions()});if(error)throw error;pvResendUntil=Date.now()+60000;shipAuthMsg(pmText('Doğrulama e-postası talebin alındı. Gelen kutunu ve spam klasörünü kontrol et.','Verification email requested. Check your inbox and spam folder.'));}
 catch(error){shipAuthMsg(pvAuthError(error),true);}
 finally{b.disabled=false;if(shipAccountMode==='login'&&!shipAccountUser)pvShowResend();}
}
pmBy('shipAuthForm').addEventListener('submit',async e=>{
 e.preventDefault();const btn=pmBy('shipAuthSubmit'),register=shipAccountMode==='register';
 btn.disabled=true;shipAuthMsg('');
 try{
  const email=pmBy('shipEmail').value.trim(),password=pmBy('shipPassword').value;
  if(register&&!pvTel){pvSyncTel(true);await pvPhoneLoading;if(!pvTel){shipAuthMsg(pmText('Telefon alanı yüklenemedi. Tekrar dene.','Phone field unavailable. Try again.'),true);return}}
  if(register&&shipAccountMode!=='register')return;
  if(register&&!pvTel.isValidNumber()){shipAuthMsg(pmText('Seçtiğin ülkeye uygun bir telefon numarası gir.','Enter a valid number for the selected country.'),true);pmBy('pvRegisterPhone').focus();return;}
  const ref=register&&pmBy('prHasCode').checked?pmBy('prCode').value.trim().toUpperCase():'';
  if(register&&pmBy('prHasCode').checked){
   const result=/^[A-F0-9]{10}$/.test(ref)?await supabaseClient.rpc('pv_ref_valid',{p_code:ref}):{data:false};
   if(result.error||result.data!==true){
    shipAuthMsg(result.error?pmText('Kod kontrol edilemedi. Tekrar dene.','Unable to verify the code. Try again.'):pmText('Referans kodu geçersiz. Kodu kontrol et.','Invalid referral code. Check your code.'),true);
    pmBy('prCode').focus();return;
   }
   if(shipAccountMode!=='register'||!pmBy('prHasCode').checked||ref!==pmBy('prCode').value.trim().toUpperCase())return;
  }
  const {data,error}=register?await supabaseClient.auth.signUp({email,password,options:{...pvEmailOptions(),data:{full_name:pvNormalizeRegisterName(pmBy('pvRegisterName').value).trim(),phone:pvTel.getNumber(),...(ref?{portiva_ref:ref}:{})}}}):await supabaseClient.auth.signInWithPassword({email,password});
  if(error)throw error;
  if(register){pmBy('prHasCode').checked=false;pmBy('prCode').value=''}
  if(register&&!data.session){shipAuthMode('login');shipAuthMsg(shipT('verify'));pvShowResend();pmBy('shipPassword').value='';return}
  shipAccountUser=data.session?.user||data.user||null;
  if(!shipAccountUser)throw new Error(pmText('Oturum açılamadı.','Could not sign in.'));
  shipAccountMode='login';shipAccountRender();window.scrollTo(0,0);
  if(register)void shipSaveEmailLanguage(pmText('tr','en'));
  await shipLoadOrders();
 }catch(error){
  const unconfirmed=error.code==='email_not_confirmed'||/email not confirmed/i.test(error.message||'');
  shipAuthMsg(pvAuthError(error),true);if(unconfirmed)pvShowResend();
 }finally{btn.disabled=false}
});
async function shipSignOut(){
 const btn=pmBy('shipLogout');btn.disabled=true;
 try{
  const {error}=await supabaseClient.auth.signOut({scope:'local'});if(error)throw error;
  shipAccountUser=null;shipAccountMode='login';shipAccountRender();shipAuthMsg(shipT('out'));window.scrollTo(0,0);
 }catch(e){shipAuthMsg(shipT('error')+e.message,true)}
 finally{btn.disabled=false}
}
pmBy('shipClaimForm').addEventListener('submit',async e=>{
 e.preventDefault();const btn=pmBy('shipClaimButton'),owner=pmOwner;btn.disabled=true;shipAuthMsg('');
 try{
  const {data,error}=await supabaseClient.rpc('shipshop_claim_order',{p_request_no:pmBy('shipClaimNo').value.trim().toUpperCase(),p_phone:pmBy('shipClaimPhone').value.trim()});
  if(owner!==pmOwner)return;
  if(error||!data){shipAuthMsg(shipT('linkerror'),true);return;}
  e.target.reset();pmClearFilters();pmSwitch(false);shipAuthMsg(shipT('linked'));await shipLoadOrders();
 }catch(e){if(owner===pmOwner)shipAuthMsg(shipT('error')+e.message,true)}
 finally{btn.disabled=false}
});

window.pvAuthReady=supabaseClient.auth.getUser().then(({data})=>{
 shipAccountUser=data?.user||null;shipAccountRender();
 if(shipAccountUser)void shipRestoreEmailLanguage(shipAccountUser);
}).catch(()=>{});
supabaseClient.auth.onAuthStateChange((event,session)=>{
 shipAccountUser=session?.user||null;
 // Supabase auth callback içinde await veya doğrudan RPC yok.
 shipAccountRender();
 if(event==='SIGNED_OUT')shipEmailLanguageSyncId++;
 if((event==='SIGNED_IN'||event==='INITIAL_SESSION')&&shipAccountUser){
   const user=shipAccountUser;
   setTimeout(()=>{if(shipAccountUser?.id===user.id)void shipRestoreEmailLanguage(user);},0);
 }
});
