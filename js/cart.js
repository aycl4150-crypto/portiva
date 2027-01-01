// Oturum taslağı ve hesap bazlı sepet eşitlemesi
const cart = [];

function updateCartCount() {
  window.pvDraft?.save();window.pvCloud?.changed();
  document.getElementById("cartCount").textContent = String(cart.length);
}
function showCart() {
  window.pvDraft?.capture();
  hideAll();
  document.getElementById("cartSection").style.display = "block";
  editItem=null;retainedPhoto=null;
  pvShop.paintCart();
  window.scrollTo(0,0);
}
function removeCartItem(index){pvShop.remove(index)}
function showCheckout() {
  if (!cart.length) return showCart();
  hideAll();
  document.getElementById("checkoutSection").style.display = "block";
  pvFillContact();window.pvOps?.paintChooser?.();
  pvShop.checkout();
  window.scrollTo(0,0);
}
function valueFrom(form, name) {
  const field = form.elements.namedItem(name);
  return field && field.value.trim() ? field.value.trim() : null;
}
function validatePhoto(photo) {
  if (!photo) return;
  if (!["image/jpeg","image/png","image/webp"].includes(photo.type)) throw new Error(pmText('JPG, PNG veya WebP seç.','Choose a JPG, PNG or WebP image.'));
  if (photo.size > 5 * 1024 * 1024) throw new Error(pmText('Fotoğraf en fazla 5 MB olabilir.','Select an image up to 5 MB.'));
}
document.getElementById("productForm").addEventListener("submit", function(e) {
  e.preventDefault();
  try {
    clearMessage();
    if(!pvShop.validateAll(this)||!pvWear.validate(this))return;
    if (!selectedCategory || !fields[selectedCategory]) throw new Error("Kategori seçmelisin.");
    const quantity = Number(valueFrom(this,"quantity"));
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000){
      this.elements.quantity.focus();throw new Error(pmText('1 ile 10.000 arasında bir adet gir.','Enter a quantity between 1 and 10,000.'));
    }
    const photo = this.elements.namedItem("photo").files[0] || retainedPhoto || null;
    validatePhoto(photo);
    const item = {category:selectedCategory, quantity, photo};
    for (const key of ["product_name","brand","model","size","color","specs","package_preference","description"]) {
      item[key] = valueFrom(this,key);
    }
    if(selectedCategory==='Giyim')item.specs=pvWear.pack(this);else item.specs=pvWear.packOther(this);
    item.description=pvShop.description();
    if (!item.product_name) throw new Error("Ürün adını yaz.");
    if(window.pvCrew?.choosing)return window.pvCrew.submitExtra(item,e.submitter?.classList.contains('pvExtraMore'));
    const target=cart.indexOf(editItem);
    if(target<0&&cart.length>=60)throw new Error(pmText('Sepetinde en fazla 60 ürün çeşidi olabilir.','You can add up to 60 products.'));
    window.pvDraft?.submitted();
    if(target>=0) cart.splice(target,1,item);
    else cart.push(item);
    retainedPhoto=null;editItem=null;
    if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
    updateCartCount();
    pvPictures.look(item);
    this.reset();
    updatePhotoPreview();
    if(target>=0)showCart();else pvShop.added(item);
  } catch (err) { showMessage(err.message,"error");document.getElementById('formMessage').scrollIntoView({block:'center'}); }
});

// Mevcut Supabase RPC ile tüm sepet tek talep olarak kaydedilir.
document.getElementById("checkoutForm").addEventListener("submit", async function(e) {
  e.preventDefault();
  const button = document.getElementById("checkoutButton");
  const message = document.getElementById("checkoutMessage");
  message.className = "message";
  if (!cart.length) return showCart();
  if(button.disabled||!pvShop.validateAll(this))return;
  if(navigator.onLine===false){
    message.textContent=pmText('Çevrimdışısın. Bağlantın geldiğinde talebini yeniden gönder.','You are offline. Reconnect to submit your request.');
    message.className='message error';return;
  }
  const original=button.innerHTML;
  const contactUser=shipAccountUser;
  const items=cart.slice();
  button.disabled = true;
  button.textContent = pmText('Talep gönderiliyor…','Sending request…');
  button.setAttribute('aria-busy','true');
  document.body.classList.add('pv-sending');
  document.querySelectorAll('body>header,body>footer,#checkoutSection').forEach(el=>el.inert=true);
  try {
    // Use the same Istanbul-local timeline as the V4.1 delivery screen.
    const eta=valueFrom(this,'eta_date')||'';
    const dep=valueFrom(this,'pv_departure')||'';
    const [day,time]=eta.split('T');
    if(!day||!time||!dep)throw Error(pmText('Varış ve ayrılış tarihlerini saatleriyle birlikte gir.','Enter both arrival and departure dates and times.'));
    const {errors}=psModel.schedule(day,time,dep);
    if(errors.eta_date||errors.eta_time)throw Error(pmText('Geminin varış tarihini ve saatini kontrol et.','Check the vessel arrival date and time.'));
    if(errors.pv_departure==='sequence')throw Error(pmText('Ayrılış, varıştan sonra olmalı.','Departure must be after arrival.'));
    if(errors.pv_departure)throw Error(pmText('Ayrılış için gelecekte bir saat seç.','Select a future departure time.'));
    const departure=dep.slice(0,16)+':00+03:00';
    const deliveryNote=pvShop.note();
    const uploaded = [];
    for (const item of items) {
      if(contactUser?.id!==shipAccountUser?.id)throw new Error(pmText('Oturum değişti.','Your session has changed.'));
      let photo_path = null;
      if (item.photo) {
        validatePhoto(item.photo);
        const ext = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[item.photo.type];
        const path = crypto.randomUUID() + "." + ext;
        const {data,error} = await supabaseClient.storage.from("product-photos")
          .upload(path,item.photo,{contentType:item.photo.type,upsert:false});
        if (error) throw new Error(pmText('Fotoğraf yüklenemedi: ','Photo upload failed: ') + error.message);
        photo_path = data.path;
      }
      const {photo, ...details} = item;
      uploaded.push({...details,photo_path});
    }
    const payload = {
      customer_name:valueFrom(this,"customer_name"),
      phone:valueFrom(this,"phone"),
      vessel_name:valueFrom(this,"vessel_name"),
      imo_number:valueFrom(this,"imo_number"),
      delivery_port:valueFrom(this,"delivery_port"),
      eta_date:day,pv_departure:departure,
      delivery_note:deliveryNote,
      items:uploaded
    };
    if(contactUser?.id!==shipAccountUser?.id||items.length!==cart.length||items.some((it,i)=>it!==cart[i]))throw new Error(pmText('Sepetin veya oturumun değişti. Tekrar kontrol et.','Your cart or session has changed. Review your items.'));
    const attempt=await pvPort.attempt(payload,items,contactUser?.id);
    const {data,error} = await supabaseClient.rpc("pv_safe_order", {p_payload:payload,p_token:attempt.token});
    if(contactUser?.id!==shipAccountUser?.id)return;
    if (error) throw new Error(pmText('Talep kaydedilemedi: ','Could not save your request: ') + error.message);
    const requestNo = typeof data === "string" ? data : data?.request_no;
    if (!requestNo) throw new Error("Talep numarası alınamadı. Yöneticiyle iletişime geç.");
    attempt.finish();pvPictures.remember(requestNo,items);
    void pvSaveContact(contactUser,payload);
    const completedItemTypes = cart.length;
    const completedQuantity = cart.reduce((sum,item)=>sum+item.quantity,0);
    window.pvDraft?.clearOrder();
    cart.length = 0;
    document.getElementById('pvCheckoutItems').replaceChildren();
    document.getElementById('cartItems').replaceChildren();
    updateCartCount();
    this.reset();
    hideAll();
    document.getElementById("success").style.display = "block";
    document.getElementById("successRequestNo").textContent = requestNo;
    window.pvSuccessPhone=payload.phone;
    pvShowSummary(completedItemTypes,completedQuantity);
    document.getElementById("copyFeedback").textContent = "";
    window.scrollTo(0,0);
  } catch(err) {
    console.error("PORTIVA sepet hatası:",err);
    message.textContent = err.message || "Bir hata oluştu.";
    message.className = "message error";
  } finally {
    button.disabled = false;
    button.innerHTML=original;button.removeAttribute('aria-busy');
    document.body.classList.remove('pv-sending');
    document.querySelectorAll('body>header,body>footer,#checkoutSection').forEach(el=>el.inert=false);
  }
});


function pvShowSummary(completedItemTypes,completedQuantity){
 const section=document.getElementById('successSummary');
 section.dataset.types=completedItemTypes;
 section.dataset.units=completedQuantity;
    document.getElementById("successSummary").innerHTML = `<strong>Talep özeti</strong><div>${completedItemTypes} ürün çeşidi · ${completedQuantity} toplam adet</div><div>Fiyat teklifi, ürünler incelendikten sonra hazırlanır.</div>`;
}
