// TALEP NUMARASIYLA DETAYLI SIPARIS SORGULAMA
const TRACK_STEPS = [
  {name:"Alındı", icon:"✓"},
  {name:"İnceleniyor", icon:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5"/></svg>'},
  {name:"Fiyat Teklifi", icon:"₺"},
  {name:"Teklif Onayı", icon:"✓"},
  {name:"Ödeme", icon:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/></svg>'},
  {name:"Ürün Hazırlanıyor",icon:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/></svg>'},
  {name:"Gönderiye Çıktı",icon:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M2 17h2M2 17V5h12v12H8m6-10h5l3 5v5h-2m-4 0h-2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>'},
  {name:"Teslim Edildi",icon:"✓"}
];
const TRACK_STATUS = {
  "Yeni": {step:0, title:"Talebin Alındı", note:"Talebin incelenmeyi bekliyor. PORTIVA ekibi ürünlerini araştırıp fiyat teklifini hazırlayacak."},
  "İnceleniyor": {step:1, title:"İnceleniyor", note:"PORTIVA ekibi talep ettiğin ürünleri araştırıyor."},
  "Fiyatlandırıldı": {step:2, title:"Fiyat Teklifi Hazır", note:"Ürünlerin için fiyat teklifi hazırlandı. Ayrıntılar için PORTIVA ekibiyle iletişime geçebilirsin."},
  "Teklif Kabul Edildi": {step:3,title:"Fiyat Teklifi Onaylı",note:"Teklifini kabul ettin. PORTIVA sipariş hazırlığı için iletişime geçecek."},
  "Teklif Reddedildi": {step:2,title:"Teklif Reddedildi",note:"Yeni teklif hazırlanması bekleniyor. 24 saat içinde yeni teklif gelmezse talebin otomatik silinecek."},
  "Ürün Hazırlanıyor": {step:5,title:"Ürün Hazırlanıyor",note:"Ürünlerin tedarik edilip hazırlanıyor."},
  "Gönderiye Çıktı": {step:6,title:"Gönderiye Çıktı",note:"Siparişin teslimat için yola çıktı."},
  "Hazırlanıyor": {step:5,title:"Hazırlanıyor",note:"Siparişin hazırlanıyor."},
  "Teslimat Planlandı": {step:5,title:"Teslimat Planlandı",note:"Teslimat planlaması yapılıyor."},
  "Teslim Edildi": {step:7,title:"Teslim Edildi",note:"Siparişin teslim edildi."},
  "Tamamlandı": {step:7, title:"Tamamlandı", note:"Talebin tamamlandı. Teslimat ayrıntıları için PORTIVA ekibiyle iletişime geçebilirsin."}
};
// Translate only PORTIVA-controlled labels/statuses; never translate customer-entered text.
function shipUi(value){
  const original=String(value??'');
  return shipLang==='en' ? (shipTranslations[original] || original) : original;
}
function shipKnownCategory(value){
  const category=String(value??'Diğer');
  const categories=['Elektronik','Giyim','Kişisel İhtiyaçlar','Teknik Malzemeler','Yiyecek ve İçecek','Diğer'];
  return categories.includes(category)?shipUi(category):category;
}
function trackDetail(label, value) {
  return `<div><div class="track-muted">${escapeHTML(shipUi(label))}</div><div class="track-detail-value">${escapeHTML(value || shipUi("Belirtilmedi"))}</div></div>`;
}
function trackDate(value) {
  if (!value) return shipUi("Belirtilmedi");
  const d = new Date(value);
  return isNaN(d.getTime()) ? "Belirtilmedi" : d.toLocaleDateString(shipLang === "en" ? "en-GB" : "tr-TR");
}
function trackMoney(value) {
  const n=Number(value);
  if(!Number.isFinite(n))return '—';
  return `<span class="ship-price" data-try="${n}">${shipFormatCurrency(n)}</span>`;
}
function renderTrackItem(item, index, code) {
  item=pvWear.normalize(item);
  const parts = [
    ...pvWear.rows(item),
    ["Paket tercihi",item.package_preference],["Açıklama",item.description]
  ].filter(([,v])=>v != null && String(v).trim());
  const hasPrice=item.sale_price!==null && item.sale_price!==undefined;
  const qty=Number(item.quantity)||1;
  const pricing=hasPrice?`<div class="track-item-price"><span>Teklif edilen birim fiyat: <b>${trackMoney(item.sale_price)}</b></span><strong><span data-no-translate>${pmText(qty+" adet toplamı","Total ("+qty+(qty===1?" item)":" items)"))}:</span> ${trackMoney(Number(item.sale_price)*qty)}</strong></div>`:"";
  return `<div class="track-item">
    ${pvPictures.detail(item,index,code)}
    <div class="track-item-title">${index+1}. ${escapeHTML(item.product_name || shipUi("Ürün"))}</div>
    <div class="track-item-meta" data-no-translate>${escapeHTML(shipKnownCategory(item.category))} · ${escapeHTML(item.quantity ?? "-")} <span>${pmText("adet",qty===1?"item":"items")}</span></div>
    ${parts.map(([k,v])=>`<div class="track-item-meta"><b>${escapeHTML(shipUi(k))}:</b> <span data-no-translate>${escapeHTML(v)}</span></div>`).join("")}
    ${item.offer_image_url&&/^https:\/\//i.test(item.offer_image_url)?`<img class="offer-customer-img" src="${escapeHTML(item.offer_image_url)}" alt="Teklif edilen ürün görseli" loading="lazy" referrerpolicy="no-referrer">`:''}
    ${item.offer_description?`<div class="track-item-meta"><b>Teklif edilen ürün:</b> <span data-no-translate>${escapeHTML(item.offer_description)}</span></div>`:''}
    ${item.offer_product_url&&/^https:\/\//i.test(item.offer_product_url)?`<div class="track-item-meta"><a href="${escapeHTML(item.offer_product_url)}" target="_blank" rel="noopener noreferrer">Ürünü bağlantıda incele ↗</a></div>`:''}
    ${pricing}
  </div>`;
}
function trackDecisionPanel(request){
  if(request.quote_total===null || request.quote_total===undefined) return "";
  if(request.quote_decision==="accepted")return `<div class="track-decision"><b>✓ ${shipLang==='en'?'Quote accepted.':'Teklifi kabul ettin.'}</b><small>${shipLang==='en'?'Check your order progress above.':'Siparişinin güncel aşamalarını yukarıdan takip edebilirsin.'}</small><div id="shipDemoPayAction" data-no-translate style="margin-top:12px">${shipLang==='en'?'Loading payment…':'Ödeme bilgileri yükleniyor…'}</div></div>`;
  if(request.quote_decision==="rejected"){
    const end=request.quote_expires_at?new Date(request.quote_expires_at):null;
    return `<div class="track-decision"><b>Teklifi reddettin.</b><small><span>Yeni teklif için son süre:</span> ${end&&!isNaN(end.getTime())?escapeHTML(end.toLocaleString(shipLang === "en" ? "en-GB" : "tr-TR")):"24 saat"}. <span>Yeni teklif gelmezse talep otomatik silinir.</span></small></div>`;
  }
  if(request.status!=="Fiyatlandırıldı" || !Number.isInteger(Number(request.quote_revision)))return "";
  return `<div class="track-decision"><b>${shipLang==='en'?'Review your quote':'Teklifini incele'}</b><small>${shipLang==='en'?'The quote is accepted when demo payment is complete.':'Teklifin demo ödeme tamamlandığında kesinleşir.'}</small><div id="shipDemoPayAction" data-no-translate></div><div class="track-decision-actions"><button type="button" class="track-reject" onclick="decideShipShopQuote('rejected')">${shipLang==='en'?'Decline quote':'Teklifi reddet'}</button></div><div class="track-decision-result" id="trackDecisionMessage" role="status"></div></div>`;
}

// Demo only: never request, transmit or store actual payment card credentials.
