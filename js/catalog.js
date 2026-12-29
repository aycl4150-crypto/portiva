// KATEGORİ FORM ALANLARI

const fields = {
  "Elektronik": `
    <label>Ürün adı *</label>
    <input name="product_name" placeholder="Örn: iPhone 17 Pro" maxlength="200" required>

    <label>Marka</label>
    <input name="brand" placeholder="Örn: Apple" maxlength="120">

    <label>Model / Teknik özellikler</label>
    <input name="model" placeholder="Örn: 256 GB, siyah" maxlength="250">
  `,

  "Giyim": `
    <label>Ürün adı *</label>
    <input name="product_name" placeholder="Örn: Spor ayakkabı" maxlength="200" required>

    <label>Marka</label>
    <input name="brand" placeholder="Tercih ettiğin marka" maxlength="120">

    <label>Beden / Numara</label>
    <input name="size" placeholder="Örn: L beden / 42 numara" maxlength="80">

    <label>Renk</label>
    <input name="color" placeholder="Örn: Siyah" maxlength="80">
  `,

  "Kişisel İhtiyaçlar": `
    <label>Ürün adı *</label>
    <input name="product_name" placeholder="Örn: Tıraş makinesi" maxlength="200" required>

    <label>Marka tercihi</label>
    <input name="brand" placeholder="Tercih ettiğin marka" maxlength="120">

    <label>Ürün türü / Özellikleri</label>
    <input name="model" placeholder="İstediğin özellikler" maxlength="250">
  `,

  "Teknik Malzemeler": `
    <label>Malzeme adı *</label>
    <input name="product_name" placeholder="Örn: Dijital kumpas" maxlength="200" required>

    <label>Marka / Model</label>
    <input name="brand" placeholder="Varsa marka veya model" maxlength="120">

    <label>Ölçü / Teknik özellikler</label>
    <input name="specs" placeholder="Örn: 0-150 mm" maxlength="500">
  `,

  "Yiyecek ve İçecek": `
    <label>Ürün adı *</label>
    <input name="product_name" placeholder="Örn: Kahve" maxlength="200" required>

    <label>Marka tercihi</label>
    <input name="brand" placeholder="Tercih ettiğin marka" maxlength="120">

    <label>Paket / Miktar tercihi</label>
    <input name="package_preference" placeholder="Örn: 1 kg paket" maxlength="150">
  `,

  "Diğer": `
    <label>Aradığın ürünün adı *</label>
    <input name="product_name" placeholder="Ürün adını yaz" maxlength="200" required>

    <label>Marka / Model</label>
    <input name="brand" placeholder="Varsa marka veya model" maxlength="120">

    <label>Ürün özellikleri</label>
    <textarea name="specs" placeholder="Ürünü tarif et..." maxlength="1000"></textarea>
  `
};

let selectedCategory = "";
let editItem=null;
let retainedPhoto=null;

function hideAll(keepExtra=false) {
  document.getElementById('crewStore').style.display='none';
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

