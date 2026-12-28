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
 const note=request.status==='Fiyatlandırıldı'?t('Ürünleri ve toplam tutarı inceleyip teklifini yanıtlayabilirsin.','Review the items and total before responding to the quote.'):shipUi(status.note);
 const details=[['ship',t('Gemi adı','Vessel'),request.vessel_name],['pin',t('Teslimat limanı','Delivery port'),request.delivery_port],['date',t('Talep tarihi','Request date'),pmDate(request.created_at)],['clock',t('Tahmini varış','Estimated arrival'),pmDate(request.eta_date)]];
 const fromList=pmFromList&&shipAccountUser;
 return `<div class="pm-crumb"><button onclick="showHome()">Ana Sayfa</button>${pmIcon('chev')}<button onclick="${fromList?'showShipAccount(true)':'showTracking()'}">${fromList?t('Siparişlerim','My orders'):t('Sipariş Takibi','Order tracking')}</button>${pmIcon('chev')}<strong>${t('Sipariş detayı','Order details')}</strong></div>
 <div class="pm-title pm-detailTitle"><h1>${t('Sipariş detayı','Order details')}</h1>
 <button class="pm-btn pm-secondary" onclick="${fromList?'showShipAccount(true)':'showTracking()'}">${pmIcon(fromList?'left':'search')}${fromList?t('Siparişlerim','My orders'):t('Yeni sorgu','New search')}</button></div>
 <section class="pm-progress pm-paper">
  <div class="pm-metabar"><div>${pmLabel(request.status)}<p data-no-translate>${escapeHTML(note)}</p></div><div class="pm-num">${t('Talep no','Request no.')} ${pmCode(request.request_no)}</div></div>
  <div class="track-steps" data-no-translate style="--steps:${steps.length}">${steps.map((s,i)=>`<div class="track-step ${i<=status.step?'active':''} ${i===status.step?'current':''}" ${i===status.step?'aria-current="step"':''}><div class="track-circle">${i<status.step||s.icon==='✓'?pmIcon('check'):s.icon}</div><span>${escapeHTML(shipUi(s.name))}</span></div>`).join('')}</div>
 </section>
 <div class="pm-detailGrid">
  <div class="pm-column">
   <section class="pm-paper pm-products">
    <h2>${pmIcon('package')}${t('Sipariş içeriği','Order items')}<span>${items.length}</span></h2>
    ${items.map(renderTrackItem).join('')}
    ${!items.length?`<p class="pm-lead">${t('Ürün bilgisi bulunamadı.','No item details available.')}</p>`:''}
    ${priced?`<div class="track-quote-summary"><span>${t('Toplam teklif','Quote total')}</span><strong>${trackMoney(request.quote_total)}</strong>${request.quote_note?`<p data-no-translate>${escapeHTML(request.quote_note)}</p>`:''}</div>`:''}
    ${trackDecisionPanel(request)}
    ${priced||items.some(item=>item.sale_price!=null)?shipCurrencySelector():''}
   </section>
   <section id="shipConversation" class="pm-paper" data-no-translate></section>
  </div>
  <div class="pm-column">
   <section class="pm-paper pm-route">
    <h2>${pmIcon('pin')}${t('Teslimat bilgileri','Delivery details')}</h2>
    <dl data-no-translate>${details.map(([icon,k,v])=>`<div><dt>${pmIcon(icon)}${k}</dt><dd>${escapeHTML(v||'—')}</dd></div>`).join('')}</dl>
    <div id="shipDeliveryTracking" data-no-translate style="display:none"></div>
   </section>
   <section id="shipPaymentTracking" class="pm-paper" data-no-translate style="display:none"></section>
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
 const action=pmBy('shipDemoPayAction');
 window.pvPayLoading=action?prLoadPayment(action,no,phone):null;
 shipRefreshPrices();pmBy('pmLookup').hidden=true;result.style.display='block';
 if(!switching)window.scrollTo(0,0);
 void loadShipPaymentTracking(no,phone).catch(()=>{});
 void loadShipDeliveryTracking(no,phone).catch(()=>{});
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
    feedback.textContent="Talep numarası kopyalandı.";
  }catch(e){feedback.textContent="Kopyalanamadı. Numarayı seçerek kopyalayabilirsin.";}
}
function openSuccessTracking(){
  const no=document.getElementById("successRequestNo").textContent.trim();
  if(shipAccountUser){void showShipAccount();return;}
  showTracking();document.getElementById("trackingNumber").value=no;
  document.getElementById("trackingPhone").focus();
}

