// Shared product form, independent of the selected department.
const pvVisuals=`<div class="ps-field ps-wide pw-config" data-no-translate>
    <button type="button" class="pw-live" aria-haspopup="dialog" hidden>
     <span class="pw-live-art"></span>
     <small class="pw-live-label"></small>
     <span class="pw-expand"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></span>
    </button>
    <small class="pw-hint"></small>
    <div class="pw-palette">    <div class="pw-line"><b id="pw-color-title"></b><span class="pw-value" aria-live="polite"></span><button type="button" class="pw-clear" hidden>×</button><button type="button" class="pw-more" aria-expanded="false" aria-controls="pw-palette"></button></div>
    <div id="pw-palette" class="pw-colors" role="group" aria-labelledby="pw-color-title"></div>
    <button type="button" class="pw-other" hidden></button><div class="pw-custom" hidden><div class="ps-input"><i data-ps-icon="color"></i><input id="ps-color" name="color" maxlength="80"></div></div>
</div>
    <small class="ps-error" hidden></small>
    <dialog class="pw-view" aria-labelledby="pw-name">
     <div class="pw-view-head"><div><b class="pw-view-name" id="pw-name"></b><small class="pw-view-info" aria-live="polite"></small></div>
      <button class="pw-close" type="button" autofocus>×</button>
     </div>
     <div class="pw-stage"><div class="pw-zoom-art"></div></div>
     <button class="pw-zoom" type="button"></button>
     <div class="pw-colors pw-expanded pw-view-colors" role="group" aria-labelledby="pw-color-title" hidden></div>
    </dialog>
  </div>`;
const pvPreferences=`<details class="ps-wide pw-extra">
   <summary data-no-translate><span class="pw-sliders"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg></span><span><b class="pw-optional"></b><small class="pw-extra-note"></small></span><span class="pw-badge"></span></summary>
   <div class="ps-grid">`;
const fields={
  "Elektronik": `  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Kablosuz kulaklık" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
   <input type="hidden" name="pv_preferences" data-category="0"><input type="hidden" name="pv_overrides">
   <button type="button" class="ps-wide pw-move" data-no-translate hidden></button>
     <div class="ps-field">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
     <div class="ps-field">
   <label for="ps-model">Model / Teknik özellikler</label>
   <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-model" name="model" placeholder="Örn. Pro, 256 GB" maxlength="250"></div>
   <small class="ps-error" hidden></small>
  </div>
   ${pvVisuals}
   
   ${pvPreferences}
   <div class="ps-wide pw-specific" data-no-translate></div>
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-specs" class="pw-note"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-specs" name="specs" maxlength="1000"></div>
    <small class="ps-error" hidden></small>
   </div>
   </div>
  </details>`,
  "Giyim": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Spor ayakkabı" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
  ${pvWear.markup()}
  <input type="hidden" name="wear_options"><input type="hidden" name="wear_locks">
  <div class="ps-field ps-wide">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
  ${pvVisuals}
  <div class="ps-field ps-wide">
   <label class="pw-size-title" for="ps-size" data-no-translate>Beden / Numara</label>
   <div class="ps-sizes pw-sizes" data-no-translate></div>
   <div class="pw-pair" data-no-translate hidden></div>
   <button type="button" data-no-translate class="pw-other-size"></button><div class="ps-input"><i data-ps-icon="ruler"></i><input id="ps-size" name="size" placeholder="Beden seç veya numara yaz" maxlength="80"></div>
   <small class="ps-error" hidden></small>
  </div>
  ${pvPreferences}
  <div class="ps-field ps-wide pw-fit-field" data-no-translate hidden>
   <input type="hidden" name="wear_fit">
   <div class="pw-title" id="pw-fit-title"></div>
   <div class="pw-picks pw-fit" role="group" aria-labelledby="pw-fit-title"></div>
  </div>
  <div class="ps-field ps-wide pw-fabric">
   <label for="ps-specs">Kumaş tercihi</label>
   <div class="ps-input"><i data-ps-icon="layers"></i><input id="ps-specs" name="specs" placeholder="Örn. Pamuk" maxlength="945"></div>
   <small class="ps-error" hidden></small>
  </div>
    <div class="ps-wide pw-specific" data-no-translate></div>
   </div>
  </details>
  `,
  "Kişisel İhtiyaçlar": `  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Tıraş makinesi" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
   <input type="hidden" name="pv_preferences" data-category="2"><input type="hidden" name="pv_overrides">
   <button type="button" class="ps-wide pw-move" data-no-translate hidden></button>
     <div class="ps-field">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
     <div class="ps-field">
   <label for="ps-model">Ürün özellikleri</label>
   <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-model" name="model" placeholder="Örn. Suya dayanıklı" maxlength="250"></div>
   <small class="ps-error" hidden></small>
  </div>
   ${pvVisuals}
   
   ${pvPreferences}
   <div class="ps-wide pw-specific" data-no-translate></div>
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-specs" class="pw-note"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-specs" name="specs" maxlength="1000"></div>
    <small class="ps-error" hidden></small>
   </div>
   </div>
  </details>`,
  "Teknik Malzemeler": `  <div class="ps-field ps-wide">
   <label for="ps-product_name">Malzeme adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Dijital kumpas" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
   <input type="hidden" name="pv_preferences" data-category="3"><input type="hidden" name="pv_overrides">
   <button type="button" class="ps-wide pw-move" data-no-translate hidden></button>
     <div class="ps-field ps-wide">
   <label for="ps-brand">Marka / Model</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
   
   ${pvVisuals}
   
   ${pvPreferences}
   <div class="ps-wide pw-specific" data-no-translate></div>
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-specs" class="pw-note"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-specs" name="specs" maxlength="1000"></div>
    <small class="ps-error" hidden></small>
   </div>
   </div>
  </details>`,
  "Yiyecek ve İçecek": `  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Filtre kahve" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
   <input type="hidden" name="pv_preferences" data-category="4"><input type="hidden" name="pv_overrides">
   <button type="button" class="ps-wide pw-move" data-no-translate hidden></button>
     <div class="ps-field">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
     <div class="ps-field">
   <label for="ps-package_preference">Paket / Miktar</label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-package_preference" name="package_preference" placeholder="Örn. 1 kg paket" maxlength="150"></div>
   <small class="ps-error" hidden></small>
  </div>
   ${pvVisuals}
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-pv_allergy" class="pw-allergy"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-pv_allergy" name="pv_allergy" maxlength="160"></div>
    <small class="ps-error" hidden></small>
   </div>
   ${pvPreferences}
   <div class="ps-wide pw-specific" data-no-translate></div>
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-specs" class="pw-note"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-specs" name="specs" maxlength="1000"></div>
    <small class="ps-error" hidden></small>
   </div>
   </div>
  </details>`,
  "Diğer": `  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Ürünün adını yaz" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
   <input type="hidden" name="pv_preferences" data-category="5"><input type="hidden" name="pv_overrides">
   <button type="button" class="ps-wide pw-move" data-no-translate hidden></button>
     <div class="ps-field ps-wide">
   <label for="ps-brand">Marka / Model</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
   
   ${pvVisuals}
   
   ${pvPreferences}
   <div class="ps-wide pw-specific" data-no-translate></div>
   <div class="ps-field ps-wide" data-no-translate>
    <label for="ps-specs" class="pw-note"></label>
    <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-specs" name="specs" maxlength="1000"></div>
    <small class="ps-error" hidden></small>
   </div>
   </div>
  </details>`,
};

let selectedCategory = "";
let editItem=null;
let retainedPhoto=null;

function hideAll(keepExtra=false) {
  document.getElementById('crewStore').style.display='none';
  window.pvShop?.leave();
  window.pvRoute?.leaving();
  if(keepExtra!==true)window.pvCrew?.leaveExtra();
  window.pvHubPage?.leave();
  if(document.getElementById('tracking').style.display==='block')pmResetLookup();
  window.pvClose?.();
  closeMobileMenu();
  document.getElementById("shipAccount").style.display = "none";
  document.getElementById("home").style.display = "none";
  document.getElementById("categories").style.display = "none";
  document.getElementById("requestForm").style.display = "none";
  document.getElementById("tracking").style.display = "none";
  document.getElementById("success").style.display = "none";
  document.getElementById("cartSection").style.display = "none";
  document.getElementById("checkoutSection").style.display = "none";
}

function showCategories() {
  hideAll(true);
  document.getElementById("categories").style.display = "block";
  window.scrollTo(0, 0);
}

function showHome() {
  hideAll();
  document.getElementById("home").style.display = "block";
  window.pvSync?.();
  window.scrollTo(0, 0);
}

function selectCategory(category) {
  hideAll(true);
  selectedCategory=category;editItem=null;retainedPhoto=null;

  document.getElementById("requestForm").style.display = "block";

  document.getElementById("formTitle").textContent = "Ürün talebi";

  document.getElementById("categoryFields").innerHTML =
    fields[category];

  document.getElementById("productForm").reset();
  updatePhotoPreview();
  clearMessage();
  window.pvSetup?.(category);
  if(!window.pvCrew?.setupExtra())window.pvDraft?.restoreProduct(category);

  window.pvShop?.editor();
  window.scrollTo(0, 0);
}

function backToCategories() {
  updatePhotoPreview();
  clearMessage();
  showCategories();
}

function clearMessage() {
  const message = document.getElementById("formMessage");
  message.textContent = "";
  message.className = "message";
}

function showMessage(text, type) {
  const message = document.getElementById("formMessage");
  message.textContent = text;
  message.className = "message " + type;
}

