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
  document.getElementById("cartSection").classList.toggle("pv-cart-empty", !cart.length);
  const list = document.getElementById("cartItems");
  document.querySelector(".cart-actions button").textContent=cart.length ? "+ Başka Ürün Ekle" : "Talep Oluştur";
  editItem=null;retainedPhoto=null;
  list.innerHTML = cart.length ? cart.map((item,index) => {
    const parts = [["Marka",item.brand],["Model",item.model],["Beden",item.size],["Renk",item.color],["Özellikler",item.specs],["Paket",item.package_preference],["Açıklama",item.description]]
      .filter(([,v]) => v != null && String(v).trim());
    return `<article class="cart-item">
    <div class="cart-item-main"><div class="cart-item-index" aria-hidden="true">${window.pvCartPhoto(item)}</div>
     <div class="pv-cart-copy"><div class="cart-item-category" data-pv-category="${escapeHTML(item.category)}">${escapeHTML(shipKnownCategory(item.category))}</div>
      <div class="cart-item-title">${escapeHTML(item.product_name)}</div>
      ${parts.map(([key,val])=>`<div class="cart-item-meta"><b>${escapeHTML(key)}:</b> <span data-no-translate>${escapeHTML(val)}</span></div>`).join("")}
      <div class="pv-line-tools">
       <div class="pv-qty" data-cart-index="${index}"><button type="button" data-delta="-1" ${item.quantity<=1?'disabled':''} aria-label="Adedi azalt" data-tr-label="Adedi azalt" data-en-label="Decrease quantity">−</button><output>${item.quantity}</output><button type="button" data-delta="1" ${item.quantity>=10000?'disabled':''} aria-label="Adedi artır" data-tr-label="Adedi artır" data-en-label="Increase quantity">+</button></div>
       <button type="button" class="pv-edit" onclick="pvEdit(${index})">Düzenle</button>
      </div>
     </div>
    </div>
    <button class="cart-remove" type="button" onclick="removeCartItem(${index})" aria-label="${escapeHTML(item.product_name)} ürününü sil" data-tr-label="${escapeHTML(item.product_name)} ürününü sil" data-en-label="Remove ${escapeHTML(item.product_name)}"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M6 6l1 15h10l1-15M10 10v7m4-7v7M9 6V3h6v3"/></svg></button>
    </article>`;
  }).join("") : '<div class="cart-empty"><div class="pv-empty"><svg class="i i-cart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h2.8l2.5 12.1a1.6 1.6 0 0 0 1.6 1.3h9.6a1.6 1.6 0 0 0 1.6-1.3L22 7H6"/><circle cx="9" cy="20.4" r="1.1"/><circle cx="18" cy="20.4" r="1.1"/></svg></div><h3>Sepetin henüz boş</h3><p>Ürün kategorilerinden bir ürün ekleyerek başlayabilirsin.</p></div>';
  window.pvFillPhotos(list);
  document.getElementById("cartSummaryTypes").textContent = String(cart.length);
  document.getElementById("cartSummaryQuantity").textContent = String(cart.reduce((sum,item)=>sum+item.quantity,0));
  document.getElementById("finishShopping").disabled = cart.length === 0;
  window.scrollTo(0,0);
}
function removeCartItem(index) {
  window.pvDraft?.discardEdits();
  cart.splice(index,1);
  updateCartCount();
  showCart();
}
function showCheckout() {
  if (!cart.length) return showCart();
  hideAll();
  document.getElementById("checkoutSection").style.display = "block";
  pvFillContact();window.pvOps?.paintChooser();
  window.pvReviewCart();
  document.getElementById("checkoutSummary").textContent = cart.length + " ürün çeşidi · " + cart.reduce((sum,item)=>sum+item.quantity,0) + " adet · Tek talep numarası";
  window.scrollTo(0,0);
}
function valueFrom(form, name) {
  const field = form.elements.namedItem(name);
  return field && field.value.trim() ? field.value.trim() : null;
}
function validatePhoto(photo) {
  if (!photo) return;
  if (!["image/jpeg","image/png","image/webp"].includes(photo.type)) throw new Error("Fotoğraf JPG, PNG veya WEBP olmalı.");
  if (photo.size > 5 * 1024 * 1024) throw new Error("Fotoğraf en fazla 5 MB olabilir.");
}
document.getElementById("productForm").addEventListener("submit", function(e) {
  e.preventDefault();
  try {
    if (!selectedCategory || !fields[selectedCategory]) throw new Error("Kategori seçmelisin.");
    const quantity = Number(valueFrom(this,"quantity"));
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error("Geçerli bir adet gir.");
    const photo = this.elements.namedItem("photo").files[0] || retainedPhoto || null;
    validatePhoto(photo);
    const item = {category:selectedCategory, quantity, photo};
    for (const key of ["product_name","brand","model","size","color","specs","package_preference","description"]) {
      item[key] = valueFrom(this,key);
    }
    if (!item.product_name) throw new Error("Ürün adını yaz.");
    if(window.pvCrew?.choosing)return window.pvCrew.submitExtra(item,e.submitter?.classList.contains('pvExtraMore'));
    window.pvDraft?.submitted();
    const target=cart.indexOf(editItem);
    if(target>=0) cart.splice(target,1,item);
    else cart.push(item);
    retainedPhoto=null;editItem=null;
    if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
    updateCartCount();
    this.reset();
    updatePhotoPreview();
    showCart();
  } catch (err) { showMessage(err.message,"error"); }
});

// Mevcut Supabase RPC ile tüm sepet tek talep olarak kaydedilir.
document.getElementById("checkoutForm").addEventListener("submit", async function(e) {
  e.preventDefault();
  const button = document.getElementById("checkoutButton");
  const message = document.getElementById("checkoutMessage");
  message.className = "message";
  if (!cart.length) return showCart();
  if(button.disabled)return;
  button.disabled = true;
  button.textContent = "Talep gönderiliyor...";
  document.body.classList.add('pv-sending');
  document.querySelectorAll('header,footer,#checkoutSection .back-button,.pv-review,#checkoutForm .field-grid').forEach(el=>el.inert=true);
  try {
    const departure=window.pvOps.departureValue(this);
    const uploaded = [];
    for (const item of cart) {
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
      eta_date:valueFrom(this,"eta_date"),pv_departure:departure,
      delivery_note:valueFrom(this,"delivery_note"),
      items:uploaded
    };
    const contactUser=shipAccountUser;
    const {data,error} = await supabaseClient.rpc("pv_voyage_order", {p_payload:payload});
    if (error) throw new Error(pmText('Talep kaydedilemedi: ','Could not save your request: ') + error.message);
    const requestNo = typeof data === "string" ? data : data?.request_no;
    if (!requestNo) throw new Error("Talep numarası alınamadı. Yöneticiyle iletişime geç.");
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
    button.textContent = "Talebimi Gönder →";
    document.body.classList.remove('pv-sending');
    document.querySelectorAll('header,footer,#checkoutSection .back-button,.pv-review,#checkoutForm .field-grid').forEach(el=>el.inert=false);
  }
});


function pvShowSummary(completedItemTypes,completedQuantity){
 const section=document.getElementById('successSummary');
 section.dataset.types=completedItemTypes;
 section.dataset.units=completedQuantity;
    document.getElementById("successSummary").innerHTML = `<strong>Talep özeti</strong><div>${completedItemTypes} ürün çeşidi · ${completedQuantity} toplam adet</div><div>Fiyat teklifi, ürünler incelendikten sonra hazırlanır.</div>`;
}
