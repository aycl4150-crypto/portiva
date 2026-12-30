let currentShipShopOffer=null;
async function decideShipShopQuote(decision){
  if(!currentShipShopOffer)return;
  const action=decision==='accepted'?'kabul':'ret';
  const offerAtClick=currentShipShopOffer;
  if(!confirm(shipLang==='en'?(decision==='rejected'?'Declining starts a 24-hour window for a new quote. Continue?':'Accept this quote?'):decision==='rejected'?'Teklifi reddedersen 24 saatlik yeni teklif süresi başlayacak. Emin misin?':'Bu fiyat teklifini kabul etmek istiyor musun?'))return;
  const buttons=document.querySelectorAll('.track-decision-actions button');buttons.forEach(b=>b.disabled=true);
  const message=document.getElementById('trackDecisionMessage');if(message)message.textContent=pmText('Kararın kaydediliyor…','Saving your decision…');
  try{
    const {error}=await supabaseClient.rpc('shipshop_decide_quote',{
      p_request_no:currentShipShopOffer.request_no,
      p_phone:currentShipShopOffer.phone,
      p_revision:currentShipShopOffer.revision,
      p_decision:decision
    });
    if(error)throw error;
    if(currentShipShopOffer===offerAtClick)document.getElementById('trackingForm').requestSubmit();
  }catch(err){if(message)message.textContent=shipT('error')+err.message;buttons.forEach(b=>b.disabled=false);}
}
function pmTrackBtn(waiting){
 const btn=pmBy('trackingButton');btn.disabled=waiting;
 btn.querySelector('span').textContent=waiting?pmText('Sorgulanıyor…','Checking…'):pmText('Siparişimi sorgula','Track my order');
}
function pmResetLookup(){
 ++shipTrackingQuerySequence;pmDetail=null;pmFromList=false;currentShipShopOffer=null;shipConversationRequestNo='';
 pmBy('trackingForm').reset();pmBy('trackingResult').replaceChildren();pmBy('trackingResult').style.display='none';
 pmBy('pmLookup').hidden=false;pmBy('trackingMessage').textContent='';pmBy('trackingMessage').className='message';
 pmBy('pmHintText').hidden=true;pmBy('pmHint').setAttribute('aria-expanded','false');pmTrackBtn(false);
}
function pvOrderNavigation(){
 if(shipAccountUser)return showShipAccount();
 return showTracking();
}
function pvCrossNavigation(){
 if(shipAccountUser){pmBy("trackingNumber").focus();return;}
 return showShipAccount();
}
function showTracking(){
 hideAll();pmResetLookup();pmBy('tracking').style.display='block';window.scrollTo(0,0);
}
function renderTracking(request) {
 const status=TRACK_STATUS[request.status]||{step:0,title:request.status||'Talebin Alındı',note:'Talebinin güncel durumu görüntüleniyor.'};
 const items=Array.isArray(request.items)?request.items:[],t=pmText;
 const priced=request.quote_total!=null;
 const accepted=request.quote_decision==='accepted'||status.step>=4;
 const steps=TRACK_STEPS.slice(0,accepted?8:4);
 const ended=['İptal Edildi','İade Edildi'].includes(request.status);
 const delivered=status.step===7;
 const fold=(title,body)=>`<details class="pv-fold"><summary>${title}</summary>${body}</details>`;
 const note=ended?t('Bu sipariş kapatıldı.','This order has been closed.'):request.status==='Fiyatlandırıldı'?t('Ürünleri ve toplam tutarı inceleyip teklifini yanıtlayabilirsin.','Review the items and total before responding to the quote.'):shipUi(status.note);
 const details=[['ship',t('Gemi adı','Vessel'),request.vessel_name],['pin',t('Teslimat limanı','Delivery port'),request.delivery_port],['date',t('Talep tarihi','Request date'),pmDate(request.created_at)],['clock',t('Tahmini varış','Estimated arrival'),pmDate(request.eta_date)]];
 const fromList=pmFromList&&shipAccountUser;
 return `<div class="pm-crumb"><button onclick="showHome()">Ana Sayfa</button>${pmIcon('chev')}<button onclick="${fromList?'showShipAccount(true)':'showTracking()'}">${fromList?t('Siparişlerim','My orders'):t('Sipariş Takibi','Order tracking')}</button>${pmIcon('chev')}<strong>${t('Sipariş detayı','Order details')}</strong></div>
 <div class="pm-title pm-detailTitle"><h1>${t('Sipariş detayı','Order details')}</h1>
 <button class="pm-btn pm-secondary" onclick="${fromList?'showShipAccount(true)':'showTracking()'}">${pmIcon(fromList?'left':'search')}${fromList?t('Siparişlerim','My orders'):t('Yeni sorgu','New search')}</button></div>
 <section class="pm-progress pm-paper">
  <div class="pm-metabar"><div class="po-meta"><div class="po-status-row">${pmLabel(request.status)}<div id="poRequests" class="po" data-no-translate></div></div><p data-no-translate>${escapeHTML(note)}</p></div><div class="pm-num">${t('Talep no','Request no.')} ${pmCode(request.request_no)}</div></div>
  <div class="track-steps" data-no-translate style="${ended?'display:none;':''}--steps:${steps.length}">${steps.map((s,i)=>`<div class="track-step" data-stage="${i}"><div class="track-circle">${s.icon}</div><span>${escapeHTML(shipUi(s.name))}</span></div>`).join('')}</div>
 </section>
 ${delivered?`<section class="pm-paper" id="pvReview" data-no-translate></section>`:""}
 <div class="pm-detailGrid">
  <div class="pm-column">
   <section class="pm-paper pm-products">
    <h2>${pmIcon('package')}${t('Sipariş içeriği','Order items')}<span>${items.length}</span></h2>
    ${items.map(renderTrackItem).join('')}
    ${!items.length?`<p class="pm-lead">${t('Ürün bilgisi bulunamadı.','No item details available.')}</p>`:''}
    ${priced?`<div class="track-quote-summary"><span>${t('Toplam teklif','Quote total')}</span><strong>${trackMoney(request.quote_total)}</strong>${request.quote_note?`<p data-no-translate>${escapeHTML(request.quote_note)}</p>`:''}</div>`:''}
    ${ended?'':trackDecisionPanel(request)}
    ${priced||items.some(item=>item.sale_price!=null)?shipCurrencySelector():''}
   </section>
   <section id="shipConversation" class="pm-paper" data-no-translate></section>
  </div>
  <div class="pm-column">
   <section class="pm-paper pm-route">
    <h2>${pmIcon('pin')}${t('Teslimat bilgileri','Delivery details')}</h2>
    <dl data-no-translate>${details.map(([icon,k,v])=>`<div><dt>${pmIcon(icon)}${k}</dt><dd>${escapeHTML(v||'—')}</dd></div>`).join('')}</dl>
    <div id="${ended?'poClosedDelivery':'shipDeliveryTracking'}" data-no-translate style="display:none"></div>
   </section>
   <section id="${ended?'poClosedPayment':'shipPaymentTracking'}" class="pm-paper" data-no-translate style="display:none"></section>
  </div>
 </div>`;
}
function pmPaintDetail(data,switching=false,conversation=null){
 if(!switching)window.pvRoute?.schedule();
 const result=pmBy('trackingResult'),draft=pmBy('shipConversationText')?.value||'';
 const {request_no:no,phone}=currentShipShopOffer;
 pmDetail={data,lang:pmText('tr','en')};
 prPayment=null;closeShipDemoPayment();
 result.innerHTML=renderTracking(data);
 window.pvOps?.order(result,no,data.status);
 pvProgress(data,false);
 if(TRACK_STATUS[data.status]?.step===7){
  for(const [selector,title] of [['.pm-products',pmText('Sipariş içeriği','Order items')],['.pm-route',pmText('Teslimat bilgileri','Delivery details')],['#shipPaymentTracking',pmText('Ödeme durumu','Payment status')]]){
   const section=result.querySelector(selector);if(!section)continue;
   const fold=document.createElement('details');fold.className='pv-fold';const summary=document.createElement('summary');summary.textContent=title;fold.append(summary);section.before(fold);fold.append(section);
  }
  void pvReviewLoad(no);
 }
 const action=pmBy('shipDemoPayAction');
 window.pvPayLoading=action?prLoadPayment(action,no,phone):null;
 shipRefreshPrices();pmBy('pmLookup').hidden=true;result.style.display='block';
 if(!switching){window.scrollTo(0,0);void window.pvMember?.locate(no)}
 void loadShipPaymentTracking(no,phone).catch(()=>{});
 if(!['İptal Edildi','İade Edildi'].includes(data.status))void loadShipDeliveryTracking(no,phone).catch(()=>{});
 const section=pmBy('shipConversation');
 if(conversation){section.replaceWith(conversation);return}
 void shipLoadConversation(no).then(()=>{if(draft&&section.isConnected&&pmBy('shipConversationText')&&!pmBy('shipConversationText').value)pmBy('shipConversationText').value=draft}).catch(()=>{if(section.isConnected)section.textContent=pmText('Mesajlar yüklenemedi.','Unable to load messages.')});
}

function pvFormatTracking(raw, legacy=false, deleting=false){
 const upper=String(raw).toUpperCase();
 if(legacy)return upper.replace(/[^A-Z0-9-]/g,'').slice(0,40);
 const code=upper.replace(/[^A-Z0-9]/g,'').slice(0,8);
 return code.length>4 || (code.length===4&&!deleting) ? code.slice(0,4)+'-'+code.slice(4) : code;
}
for(const id of ['trackingNumber','shipClaimNo']){
 const field=document.getElementById(id), legacy=document.getElementById(id+'Legacy');
 const sync=()=>{field.maxLength=legacy.checked?40:9;field.pattern=legacy.checked?'[A-Z0-9\\-]{1,40}':'[A-Z0-9]{4}-[A-Z0-9]{4}';field.placeholder=legacy.checked?'PV1234ABCD5678EF90':'K7M2-9R4A';};
 legacy.addEventListener('change',()=>{sync();field.value=pvFormatTracking(field.value,legacy.checked);});
 field.addEventListener('input',e=>{field.value=pvFormatTracking(field.value,legacy.checked,e.inputType?.startsWith('delete'));});
 field.addEventListener('paste',e=>{const raw=e.clipboardData?.getData('text');if(raw==null)return;e.preventDefault();if(/^PV[A-Z0-9-]{7,}$/i.test(raw.trim())&&raw.replace(/[^a-z0-9]/gi,'').length>8){legacy.checked=true;sync();}field.value=pvFormatTracking(raw,legacy.checked);});
 field.form?.addEventListener('reset',()=>queueMicrotask(sync));sync();
}

let shipTrackingQuerySequence=0;
document.getElementById('trackingForm').addEventListener('submit',e=>{e.preventDefault();void window.pvLookup()});
window.pvLookup=async()=>{
 const seq=++shipTrackingQuerySequence;
 const message=pmBy('trackingMessage'),requestNo=pmBy('trackingNumber').value.trim().toUpperCase(),phone=pmBy('trackingPhone').value.trim();
 message.textContent='';message.className='message';pmTrackBtn(true);
 const fail=text=>{
  pmBy('trackingResult').replaceChildren();pmBy('trackingResult').style.display='none';
  pmBy('pmLookup').hidden=false;pmDetail=null;currentShipShopOffer=null;shipConversationRequestNo='';
  message.textContent=text;message.className='message error';
 };
 try{
  const {data,error}=await supabaseClient.rpc('lookup_shipshop_cart_request',{p_request_no:requestNo,p_phone:phone});
  if(seq!==shipTrackingQuerySequence)return;
  if(error)throw error;
  if(!data||!data.request_no){
   fail(pmText('Talep numarası veya telefon eşleşmedi. Bilgilerini kontrol et.','No match. Check the request number and phone number.'));return;
  }
  currentShipShopOffer={request_no:data.request_no,phone:phone,revision:data.quote_revision};
  pmPaintDetail(data);
 }catch(error){
  if(seq===shipTrackingQuerySequence)fail(pmText('Sipariş bilgileri alınamadı. Lütfen tekrar dene.','Unable to load your order. Please try again.'));
 }finally{if(seq===shipTrackingQuerySequence)pmTrackBtn(false);window.pvRoute?.schedule()}
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}


// Arayuz yardimci fonksiyonlari
// Ortak siparis adimlari, mobil menu ve fotograf onizlemesi
const journeyLabels = ["Ürün seçimi","Sepet","Teslimat","Tamamlandı"];
document.querySelectorAll(".journey").forEach(el=>{
  const current = Number(el.dataset.step);
  el.innerHTML = journeyLabels.map((label,index)=>{
    const step=index+1;
    return `${index ? '<span class="journey-connector" aria-hidden="true"></span>' : ''}<span class="journey-step ${step===current?'is-active':step<current?'is-done':''}" ${step===current?'aria-current="step"':''}><span class="journey-number">${step<current?'✓':step}</span><span>${label}</span></span>`;
  }).join("");
});
function toggleMobileMenu(){
  const nav=document.getElementById("siteNav");
  const open=nav.classList.toggle("is-open");
  document.getElementById("mobileMenuToggle").setAttribute("aria-expanded",String(open));
}
function closeMobileMenu(){
  const nav=document.getElementById("siteNav");
  if(nav) nav.classList.remove("is-open");
  const toggle=document.getElementById("mobileMenuToggle");
  if(toggle) toggle.setAttribute("aria-expanded","false");
}
const photoInput=document.getElementById("productPhoto");
const photoDrop=document.getElementById("photoDrop");
const photoPreview=document.getElementById("photoPreview");
let previewUrl=null;
function updatePhotoPreview(){
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
  const file=photoInput.files?.[0]||retainedPhoto;
  photoPreview.replaceChildren();
  if(!file) return;
  const label=document.createElement("span");
  label.textContent=file.name+" · "+(file.size/1024/1024).toFixed(2)+" MB";
  if(file.type.startsWith("image/")){
    previewUrl=URL.createObjectURL(file);
    const img=document.createElement("img");img.src=previewUrl;img.alt="Seçilen ürün fotoğrafı";
    photoPreview.appendChild(img);
  }
  photoPreview.appendChild(label);
  const clear=document.createElement('button');
  clear.type='button';clear.className='pv-remove-photo';clear.textContent='Kaldır';
  clear.onclick=()=>{photoInput.value='';retainedPhoto=null;updatePhotoPreview()};
  photoPreview.appendChild(clear);
}
photoInput.addEventListener("change",updatePhotoPreview);
["dragenter","dragover"].forEach(name=>photoDrop.addEventListener(name,e=>{e.preventDefault();photoDrop.classList.add("is-dragging");}));
["dragleave","drop"].forEach(name=>photoDrop.addEventListener(name,e=>{e.preventDefault();photoDrop.classList.remove("is-dragging");}));
photoDrop.addEventListener("drop",e=>{
  const file=e.dataTransfer?.files?.[0];if(!file)return;
  const dt=new DataTransfer();dt.items.add(file);photoInput.files=dt.files;updatePhotoPreview();
});
async function copyRequestNumber(){
  const no=document.getElementById("successRequestNo").textContent.trim();
  const feedback=document.getElementById("copyFeedback");
  try{
    if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(no);}
    else{const input=document.createElement("textarea");input.value=no;input.style.position="fixed";input.style.opacity="0";document.body.appendChild(input);input.select();const ok=document.execCommand("copy");input.remove();if(!ok)throw new Error("Kopyalama başarısız");}
    feedback.textContent=pmText('✓ Talep numaran kopyalandı.','✓ Request number copied.');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)feedback.animate?.([{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:180});
  }catch(e){const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(pmBy('successRequestNo'));selection?.removeAllRanges();selection?.addRange(range);feedback.textContent=pmText('Otomatik kopyalama engellendi. Seçili numarayı kopyalayabilirsin.','Automatic copying was blocked. Copy the selected number.');}
}
function openSuccessTracking(){
  const no=document.getElementById("successRequestNo").textContent.trim();
  const phone=window.pvSuccessPhone;
  showTracking();
  const legacy=pmBy('trackingNumberLegacy');
  legacy.checked=!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(no);
  legacy.dispatchEvent(new Event('change'));
  pmBy('trackingNumber').value=no;
  if(!phone){pmBy('trackingPhone').focus();return}
  pmBy('trackingPhone').value=phone;
  void window.pvLookup();
}


function pvProgress(request,paid){
 const step=TRACK_STATUS[request.status]?.step??0;
 const completed=step>=7?7:step===6?5:step===5?4:paid&&step>=3?4:step;
 const running=step===6?6:step===5||paid&&step===3?5:-1;
 document.querySelectorAll('#trackingResult .track-step').forEach((el,i)=>{
  el.classList.toggle('active',i<=completed);el.classList.toggle('pv-running',i===running);
  el.querySelector('.track-circle').innerHTML=i<=completed?pmIcon('check'):TRACK_STEPS[i].icon;
  if(i===running)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
}
async function pvReviewLoad(no){
 const box=pmBy('pvReview');if(!box)return;
 const t=pmText, labels=[t('Hizmet kalitesi','Service quality'),t('Ürün memnuniyeti','Product satisfaction'),t('Teslimat performansı','Delivery performance')];
 box.textContent=t('Değerlendirme yükleniyor…','Loading review…');
 const fail=()=>{if(box.isConnected)box.textContent=t('Değerlendirme yüklenemedi. Sayfayı yenileyin.','Unable to load review. Refresh the page.');};
 try{
 const {data,error}=await supabaseClient.rpc('pv_review_get',{p_no:no});if(error)throw error;if(!box.isConnected)return;
 if(data){const scores=[data.service,data.product,data.delivery];box.classList.add('pv-review-saved');box.innerHTML=`<details class="pv-review-details"><summary><span class="pv-review-check">✓</span><span>${t('Değerlendirmen','Your review')}</span><span class="pv-review-chevron" aria-hidden="true"></span></summary><div class="pv-review-body"><div class="pv-review-score"><strong>${(scores.reduce((a,b)=>a+Number(b),0)/3).toFixed(1)}</strong><span>/ 5 · ${t('Genel puanın','Overall rating')}</span></div>${labels.map((l,i)=>`<div class="pv-review-result"><span>${l}</span><span class="pv-review-stars" aria-label="${scores[i]}/5">${[1,2,3,4,5].map(n=>`<span class="${n<=scores[i]?'chosen':''}">★</span>`).join('')}</span></div>`).join('')}${data.comment?`<div class="pv-review-comment"><strong>${t('Yorumun','Your comment')}</strong><p>${escapeHTML(data.comment)}</p></div>`:''}<p class="pv-review-note">${t('Değerlendirmen kaydedildi. Teşekkür ederiz!','Your review is saved. Thank you!')}</p></div></details>`;return;}
 if(!shipAccountUser){box.textContent=t('Değerlendirmek için siparişin bağlı olduğu hesabına giriş yap.','Sign in to the account linked to this order.');return;}
 box.innerHTML=`<div class="pv-review-heading"><span class="pv-review-emblem">★</span><div><h2>${t("PORTIVA’yı Değerlendir","Review PORTIVA")}</h2><p>${t("Deneyimin bizim için değerli.","Your experience matters to us.")}</p></div></div><form class="pv-review-form">${labels.map((l,i)=>`<fieldset><legend>${l}</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating${i}" value="${n}" required><span aria-hidden="true">★</span><span class="pv-sr">${n}/5</span></label>`).join('')}</fieldset>`).join('')}<label>${t('Yorumun (isteğe bağlı)','Comment (optional)')}<textarea maxlength="2000" rows="3" placeholder="${t('Deneyimini bizimle paylaş…','Share your experience…')}"></textarea></label><p>${t('Yorumun yalnızca PORTIVA ekibine görünür. Gönderilen değerlendirme değiştirilemez.','Only PORTIVA staff can see your comment. Submitted reviews cannot be edited.')}</p><button class="pm-btn pm-primary" type="submit">${t('Değerlendirmeyi gönder','Submit review')}</button><p role="status"></p></form>`;
 const form=box.querySelector('form');form.onchange=()=>form.querySelectorAll('fieldset').forEach(f=>{const n=Number(f.querySelector('input:checked')?.value||0);f.querySelectorAll('label').forEach((l,i)=>l.classList.toggle('chosen',i<n));});
 form.onsubmit=async e=>{e.preventDefault();if(!confirm(t('Değerlendirme değiştirilemez. Gönderilsin mi?','Submit this permanent review?')))return;const btn=form.querySelector('button');btn.disabled=true;const values=new FormData(form);try{const fields={p_no:no,p_service:Number(values.get('rating0')),p_product:Number(values.get('rating1')),p_delivery:Number(values.get('rating2')),p_comment:form.querySelector('textarea').value};let {error}=await supabaseClient.rpc('pv_review_record',fields);if(error?.code==='PGRST202')({error}=await supabaseClient.rpc('pv_review_submit',fields));if(error)throw error;if(box.isConnected)await pvReviewLoad(no);}catch(e){form.querySelector('[role=status]').textContent=t('Kaydedilemedi. Tekrar deneyin.','Could not save. Try again.');btn.disabled=false;}};
 }catch(e){fail();}
}
