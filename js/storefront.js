
/* PORTIVA | Storefront enhancements */
(()=>{
'use strict';
const cats=["Elektronik", "Giyim", "Kişisel İhtiyaçlar", "Teknik Malzemeler", "Yiyecek ve İçecek", "Diğer"], englishCats=["Electronics", "Clothing", "Personal Essentials", "Technical Supplies", "Food & Drinks", "Other"], items=[["Taşınabilir şarj cihazı", "Power bank", 0, "powerbank,power bank,pil,battery"], ["Kablosuz kulaklık", "Wireless earbuds", 0, "airpods,bluetooth,kulaklik,headphones"], ["Çelik termos", "Travel flask", 2, "termos,suluk,thermos,travel mug"], ["Güneş gözlüğü", "Sunglasses", 1, "gozluk,gunes,sunglass"], ["Dijital multimetre", "Digital multimeter", 3, "multimetre,olcu aleti,voltmetre"], ["Bluetooth hoparlör", "Bluetooth speaker", 0, "speaker,hoparlor"], ["Seyahat sırt çantası", "Travel backpack", 1, "backpack,canta"], ["Tıraş makinesi", "Electric shaver", 2, "tras,tiras,shaver,razor"], ["Harici SSD", "External SSD", 0, "ssd,harici disk,harici ssd,portable ssd,external drive,taşınabilir ssd"], ["Mini projeksiyon", "Mini projector", 0, "projeksiyon,projektör,projector,taşınabilir projeksiyon,portable projector"], ["Hızlı şarj adaptörü", "Fast charger", 0, "şarj aleti,adaptör,şarj cihazı,charger,usb-c,usb c,şarj adaptörü,wall charger"], ["Kitap", "Book", 5, "kitap,kitaplar,roman,book,books,novel"], ["4K medya oynatıcı", "4K media player", 0, "tv box,tv kutusu,android tv,medya oynatıcı,media player,4k,mediaplayer"]];
const $ = (selector,scope=document)=>scope.querySelector(selector);
const all = (selector,scope=document)=>Array.from(scope.querySelectorAll(selector));
const english=()=>shipLang==='en';
const label=(tr,en)=>english()?en:tr;
const categoryText=n=>english()?englishCats[n]:cats[n];
const itemText=n=>items[n][english()?1:0];
const quick=$('#quickItem'), results=$('#quickList'), form=$('#quickForm'), lang=$('#langOptions'), choose=$('#chooseLang');
const catsNodes=all('#categories .category');
const pic=(n,kind='cat')=>'<span aria-hidden="true" class="pv-photo '+kind+'-photo p'+n+'"></span>';
catsNodes.forEach((el,n)=>$('.category-icon',el).innerHTML=pic(n));

function structureFields(grid){
 const labels=all(':scope > label',grid);
 for(const [i,l] of labels.entries()){
  const field=l.nextElementSibling;
  if(!field || !field.matches('input,textarea'))continue;
  const wrap=document.createElement('div');wrap.className='pv-field';
  if(field.matches('textarea') || (i===labels.length-1 && labels.length%2===1 && !grid.id)) wrap.classList.add('wide');
  field.id=field.id||'pv-'+field.name;
  l.htmlFor=field.id;
  l.before(wrap);wrap.append(l,field);
 }
 if(grid.id==='categoryFields' && labels.length%2===0) grid.lastElementChild.classList.add('wide');
}
all('#checkoutForm .field-grid').forEach(structureFields);

function closeResults(){
 results.hidden=true;quick.setAttribute('aria-expanded','false');quick.removeAttribute('aria-activedescendant');index=-1;
}
function closeLang(){lang.hidden=true;choose.setAttribute('aria-expanded','false')}
window.pvClose=()=>{closeResults();closeLang()};
let helpScroll=0;
window.pvGo=id=>{
 const node=document.getElementById(id);
 if(!node)return;
 const turn=++helpScroll;
 if($('#home').style.display!=='block')showHome();
 else {pvClose();closeMobileMenu();}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(turn!==helpScroll||$('#home').style.display!=='block')return;
  node.setAttribute('tabindex','-1');node.focus({preventScroll:true});
  node.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }));
};
window.pvLocalize=lng=>{
 const box=$('#langName');
 if(box.textContent!==lng.toUpperCase()){
  box.textContent=lng.toUpperCase();
  Array.from(select.options).forEach((o,i)=>{o.textContent=categoryText(i)});
  all('[data-pv-category]').forEach(el=>el.textContent=shipKnownCategory(el.dataset.pvCategory));
 }
 all('[data-en-label]').forEach(el=>{
  const title=lng==='en'?el.dataset.enLabel:el.dataset.trLabel;
  if(el.getAttribute('aria-label')!==title) el.setAttribute('aria-label',title);
 });
};
choose.addEventListener('click',()=>{
 const open=lang.hidden;
 closeMobileMenu();closeResults();
 lang.hidden=!open;choose.setAttribute('aria-expanded',String(open));
});
lang.addEventListener('click',()=>{closeLang();choose.focus({preventScroll:true})});
$('#mobileMenuToggle').addEventListener('click',pvClose);
document.addEventListener('click',e=>{
 if(!form.contains(e.target))closeResults();
 if(!e.target.closest('.pv-languages'))closeLang();
 if(!e.target.closest('#siteNav,#mobileMenuToggle'))closeMobileMenu();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!lang.hidden)choose.focus();
  if($('#siteNav').classList.contains('is-open'))$('#mobileMenuToggle').focus();
  pvClose();closeMobileMenu();
 }
});
window.addEventListener('resize',()=>{if(innerWidth>929)closeMobileMenu()});
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const rail=$('#productRail'),back=$('[data-scroll="-1"]'),next=$('[data-scroll="1"]');
function syncRail(){
 if(!rail.clientWidth)return;
 back.disabled=rail.scrollLeft<2;
 next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<3;
}
window.pvSync=syncRail;
rail.addEventListener('scroll',syncRail,{passive:true});
new ResizeObserver(syncRail).observe(rail);
all('[data-scroll]').forEach(btn=>btn.addEventListener('click',()=>{
 const [a,b]=rail.children;
 const step=b.offsetLeft-a.offsetLeft;
 rail.scrollBy({left:Number(btn.dataset.scroll)*step*Math.max(1,Math.round(rail.clientWidth/step)-1),behavior:reduce.matches?'instant':'smooth'});
}));
const slides=all('.pv-slide'),dots=all('[data-slide]');
let slide=0,origin=null;
function goSlide(n){
 slide=(n+slides.length)%slides.length;
 slides.forEach((el,i)=>{el.hidden=i!==slide;dots[i].setAttribute('aria-pressed',String(i===slide))});
}
dots.forEach((el,i)=>el.addEventListener('click',()=>goSlide(i)));
all('[data-turn]').forEach(btn=>btn.addEventListener('click',()=>goSlide(slide+Number(btn.dataset.turn))));
const showcase=$('.pv-showcase');
showcase.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
showcase.addEventListener('touchend',e=>{
 if(!origin)return;
 const x=e.changedTouches[0].clientX-origin.clientX,y=e.changedTouches[0].clientY-origin.clientY;
 if(Math.abs(x)>45 && Math.abs(x)>1.5*Math.abs(y))goSlide(slide+(x<0?1:-1));
 origin=null;
},{passive:true});
showcase.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();goSlide(slide+(e.key==='ArrowRight'?1:-1));dots[slide].focus({preventScroll:true})}});
function draft(category,name='',extra=''){
 closeResults();quick.value='';quick.blur();
 window.pvDraft?.fresh();selectCategory(cats[category]);
 const field=$('#categoryFields [name="product_name"]');
 field.value=name;preview();
 $('#productDescription').value=extra;
 if(!name)field.focus({preventScroll:true});
}
function requestItem(n){draft(items[n][2],itemText(n))}
all('[data-prod]').forEach(btn=>btn.addEventListener('click',()=>requestItem(Number(btn.dataset.prod))));
const normalize=text=>text.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const categoryKeywords=[
 /ssd|harici disk|external drive|projeksiyon|projektor|projector|medya oynatici|media player|tv box|tv kutusu|android tv|adaptor|telefon|tablet|bilgisayar|laptop|iphone|ipad|macbook|monitor|kamera|camera|akilli saat|kulaklik|power ?bank|sarj|elektronik|headphone|phone|earbuds|watch|speaker|usb|hoparlor|bluetooth|gaming|playstation|oyun konsolu|charger|elec(tronic)?s?/,
 /kiyafet|giyim|mont\b|shirt|tisort|sweat|pantolon|kazak|ayakkabi|terlik|corap|gozluk|canta|jacket|shoes|sneaker|clothes|pants|backpack|sunglass/,
 /bakim|kisisel|krem|sampuan|dis fircasi|sabun|parfum|termos|tir?as|tras|tiras|havlu|shampoo|towel|shave|perfume|flask|cream/,
 /matkap|tornavida|anahtar|kumpas|multimetre|olcu|teknik|pense|drill|tool|multimeter|wrench/,
 /kahve|cay\b|cikolata|yiyecek|icecek|biskuvi|coffee|tea\b|chocolate|snack|gida|food|drink/
];
const looksLink=q=>/^(https?:\/\/|www\.)\S+$/i.test(q);
function textDraft(q){
 if(!q){showCategories();return}
 if(looksLink(q)){draft(5,'',q);return}
 const n=normalize(q);
 const cat=cats.findIndex((el,i)=>[el,englishCats[i]].some(t=>normalize(t)===n));
 if(cat>=0){draft(cat);return}
 const direct=items.findIndex(([tr,en,k,aliases],i)=>i>=8&&[tr,en,...aliases.split(',')].some(x=>normalize(x)===n));
 if(direct>=0){requestItem(direct);return}
 const inferred=categoryKeywords.findIndex(re=>re.test(n));
 draft(inferred===-1?5:inferred,q.length<=200?q:'',q.length<=200?'':q);
}
let rows=[],index=-1;
results.setAttribute('data-no-translate','');
function addOption(text,fn,art='',meta='',cls=''){
 const el=document.createElement('button');
 el.type='button';el.className='pv-suggest '+cls;el.id='pvOption'+rows.length;el.tabIndex=-1;
 el.setAttribute('role','option');el.setAttribute('aria-selected','false');
 if(art)el.innerHTML=art;
 else el.append($('.pv-paction .i-plus').cloneNode(true));
 const word=document.createElement('span');word.textContent=text;el.append(word);
 if(meta){const aux=document.createElement('small');aux.textContent=meta;el.append(aux)}
 el.addEventListener('click',fn);el.addEventListener('mousedown',e=>e.preventDefault());
 rows.push({el,fn});results.append(el);
}
function suggest(){
 closeLang();closeMobileMenu();
 const q=quick.value.trim(),n=normalize(q);
 results.replaceChildren();rows=[];index=-1;quick.removeAttribute('aria-activedescendant');
 const match=(...names)=>names.some(name=>normalize(name).includes(n));
 if(q)addOption(looksLink(q)?label('Bağlantıyla talep oluştur','Request using this link'):label('Talep oluştur · ','Request · ')+q,()=>textDraft(q),'','','heading');
 else addOption(label('Tüm kategorilere göz at','Browse all categories'),()=>textDraft(''),$('.pv-cats-link svg').outerHTML,'','heading');
 if(!looksLink(q)){
  cats.forEach((cat,i)=>{
   if(n && match(cat,englishCats[i])) addOption(categoryText(i),()=>draft(i),pic(i),label('Kategori','Category'));
  });
  for(const [i,item] of items.entries()){
   if(rows.length>=6)break;
   if(!n || match(item[0],item[1],item[3]))addOption(itemText(i),()=>requestItem(i),pic(i,'prod'),categoryText(item[2]));
  }
 }
 results.hidden=false;quick.setAttribute('aria-expanded','true');
}
quick.addEventListener('focus',suggest);
quick.addEventListener('click',()=>{if(results.hidden)suggest()});
quick.addEventListener('input',suggest);
quick.addEventListener('keydown',e=>{
 if(e.key==='Tab'){closeResults();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;
 e.preventDefault();if(results.hidden)suggest();
 index=index<0?(e.key==='ArrowDown'?0:rows.length-1):(index+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
 rows.forEach(({el},i)=>el.setAttribute('aria-selected',String(i===index)));
 quick.setAttribute('aria-activedescendant',rows[index].el.id);
 rows[index].el.scrollIntoView({block:'nearest'});
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!results.hidden && index>=0)rows[index].fn();
 else textDraft(quick.value.trim());
});
// Preserve entered specifications while a customer changes the item category.
const select=$('#pvCategory'), quantity=$('#productQuantity'), productForm=$('#productForm');
const activeImage=$('#pvActiveImage');
let draftFields={};
cats.forEach((text,i)=>select.add(new Option(categoryText(i),text)));
const itemPic=(name,cat)=>{
 const i=items.findIndex(([tr,en,k])=>cats[k]===cat && [tr,en].some(t=>normalize(t)===normalize(name||'')));
 return i<0?pic(Math.max(0,cats.indexOf(cat))):pic(i,'prod');
};
function preview(){
 const name=productForm.elements.namedItem('product_name')?.value;
 const art=itemPic(name,selectedCategory);
 if(activeImage.dataset.art!==art){activeImage.dataset.art=art;activeImage.innerHTML=art;}
}
function loadFields(){
 structureFields($('#categoryFields'));
 all('input,textarea',$('#categoryFields')).forEach(el=>{el.value=draftFields[el.name]||''});
 preview();
}
window.pvRefreshEditor=()=>{stepButtons();preview();setEditor(!!editItem)};
function setEditor(active){
 $('#formTitle').textContent=active?'Ürünü düzenle':'Ürün talebi';
 $('#submitButton').textContent=active?'Değişiklikleri Kaydet →':'Sepete Ekle →';
 $('#pvReturn').textContent=active?'← Sepete dön':'← Kategorilere dön';
}
function stepButtons(){
 const n=Number(quantity.value);
 $('[data-step-qty="-1"]').disabled=n<=1;
 $('[data-step-qty="1"]').disabled=n>=10000;
}
window.pvSetup=cat=>{
 draftFields={};select.value=cat;
 setEditor(false);loadFields();stepButtons();
};
window.pvCartPhoto=item=>itemPic(item.product_name,item.category);
window.pvBackFromProduct=()=>{if(editItem)showCart();else backToCategories()};
window.pvEdit=index=>{
 const row=cart[index];if(!row)return;
 window.pvDraft?.fresh();selectCategory(row.category);
 editItem=row;
 draftFields={...row};
 all('input,textarea',$('#categoryFields')).forEach(el=>el.value=row[el.name]||'');
 $('#productDescription').value=row.description||'';
 quantity.value=row.quantity;
 retainedPhoto=row.photo;
 updatePhotoPreview();stepButtons();preview();setEditor(true);
};
select.addEventListener('change',()=>{
 all('input,textarea',$('#categoryFields')).forEach(el=>draftFields[el.name]=el.value);
 selectedCategory=select.value;window.pvRoute?.schedule(true);
 $('#categoryFields').innerHTML=fields[selectedCategory];
 loadFields();
});
$('#categoryFields').addEventListener('input',preview);
all('[data-step-qty]').forEach(btn=>btn.addEventListener('click',()=>{
 const n=Number(quantity.value)||0;
 quantity.value=Math.min(10000,Math.max(1,Math.floor(n)+Number(btn.dataset.stepQty)));
 stepButtons();
}));
quantity.addEventListener('input',stepButtons);
function renderUserPhoto(el,file){
 if(!file||!el)return;
 const img=new Image(),url=URL.createObjectURL(file);
 img.className='pv-uploaded';img.alt='';
 img.onload=()=>{URL.revokeObjectURL(url);if(el.isConnected)el.replaceChildren(img)};
 img.onerror=()=>URL.revokeObjectURL(url);
 img.src=url;
}
window.pvFillPhotos=scope=>all('.cart-item-index',scope).forEach((el,i)=>renderUserPhoto(el,cart[i]?.photo));
window.pvReviewCart=()=>{
 const box=$('#pvCheckoutItems');box.replaceChildren();
 cart.forEach(item=>{
  const el=document.createElement('div');el.className='pv-review-item';
  el.innerHTML='<div class="cart-item-index" aria-hidden="true">'+pvCartPhoto(item)+'</div><span data-no-translate></span><b></b>';
  $('span[data-no-translate]',el).textContent=item.product_name;
  $('b',el).textContent='× '+item.quantity;
  box.append(el);
 });
 pvFillPhotos(box);
};
$('#cartItems').addEventListener('click',event=>{
 const btn=event.target.closest('[data-delta]');if(!btn)return;
 const wrap=btn.closest('[data-cart-index]'),item=cart[Number(wrap.dataset.cartIndex)];
 if(!item)return;
 window.pvDraft?.discardEdits();item.quantity=Math.min(10000,Math.max(1,item.quantity+Number(btn.dataset.delta)));
 window.pvDraft?.save();window.pvCloud?.changed();$('output',wrap).textContent=item.quantity;
 $('[data-delta="-1"]',wrap).disabled=item.quantity<=1;
 $('[data-delta="1"]',wrap).disabled=item.quantity>=10000;
 $('#cartSummaryQuantity').textContent=String(cart.reduce((sum,x)=>sum+x.quantity,0));
});

pvLocalize(shipLang);syncRail();

})();


