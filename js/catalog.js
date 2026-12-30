// Keep field names in sync with request_items and saved drafts.
const fields = {
  "Elektronik": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Kablosuz kulaklık" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field ps-wide">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field">
   <label for="ps-model">Model / Teknik özellikler</label>
   <div class="ps-input"><i data-ps-icon="tune"></i><input id="ps-model" name="model" placeholder="Örn. Pro, 256 GB" maxlength="250"></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field">
   <label for="ps-color">Renk</label>
   <div class="ps-input"><i data-ps-icon="color"></i><input id="ps-color" name="color" placeholder="Örn. Siyah" maxlength="80"></div>
   <small class="ps-error" hidden></small>
  </div>
  `,
  "Giyim": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Spor ayakkabı" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
  ${pvWear.markup()}
  <input type="hidden" name="wear_options"><input type="hidden" name="wear_locks">
  <div class="ps-field ps-wide pw-config" data-no-translate>
    <button type="button" class="pw-live" aria-expanded="false" hidden>
     <span class="pw-live-art"></span>
     <span class="pw-live-copy"><small class="pw-live-label"></small><strong class="pw-live-name"></strong><span class="pw-live-summary"></span><small class="pw-hint"></small></span>
     <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>
    </button>
    <div class="pw-line"><b id="pw-color-title"></b><span class="pw-value" aria-live="polite"></span><button type="button" class="pw-clear" hidden>×</button><button type="button" class="pw-more" aria-expanded="false" aria-controls="pw-palette"></button></div>
    <div id="pw-palette" class="pw-colors" role="group" aria-labelledby="pw-color-title"></div>
    <div class="pw-custom" hidden><div class="ps-input"><i data-ps-icon="color"></i><input id="ps-color" name="color" maxlength="80"></div></div>
    <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field ps-wide">
   <label class="pw-size-title" for="ps-size" data-no-translate>Beden / Numara</label>
   <div class="ps-sizes pw-sizes" data-no-translate></div>
   <div class="pw-pair" data-no-translate hidden></div>
   <div class="ps-input"><i data-ps-icon="ruler"></i><input id="ps-size" name="size" placeholder="Beden seç veya numara yaz" maxlength="80"></div>
   <small class="ps-error" hidden></small>
  </div>
  <details class="ps-wide pw-extra">
   <summary data-no-translate><span><b class="pw-optional"></b><small class="pw-extra-note"></small></span></summary>
   <div class="ps-grid">
  <div class="ps-field ps-wide">
   <label for="ps-brand">Marka</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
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
  "Kişisel İhtiyaçlar": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Tıraş makinesi" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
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
  `,
  "Teknik Malzemeler": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Malzeme adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Dijital kumpas" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field">
   <label for="ps-brand">Marka / Model</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field">
   <label for="ps-specs">Ölçü / Teknik özellikler</label>
   <div class="ps-input"><i data-ps-icon="ruler"></i><input id="ps-specs" name="specs" placeholder="Örn. 0–150 mm" maxlength="500"></div>
   <small class="ps-error" hidden></small>
  </div>
  `,
  "Yiyecek ve İçecek": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Örn. Filtre kahve" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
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
  `,
  "Diğer": `
  <div class="ps-field ps-wide">
   <label for="ps-product_name">Ürün adı<span class="ps-star" aria-hidden="true">*</span></label>
   <div class="ps-input"><i data-ps-icon="package"></i><input id="ps-product_name" name="product_name" placeholder="Ürünün adını yaz" maxlength="200" required></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field ps-wide">
   <label for="ps-brand">Marka / Model</label>
   <div class="ps-input"><i data-ps-icon="tag"></i><input id="ps-brand" name="brand" placeholder="Tercih ettiğin marka" maxlength="120"></div>
   <small class="ps-error" hidden></small>
  </div>
  <div class="ps-field ps-wide">
   <label for="ps-specs">Ürün özellikleri</label>
   <div class="ps-input"><i data-ps-icon="tune"></i><textarea id="ps-specs" name="specs" placeholder="Ölçü, renk veya model" maxlength="1000"></textarea></div>
   <small class="ps-error" hidden></small>
  </div>
  `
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

