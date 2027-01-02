// The tab owns the checkout. Files use structured cloning, never URL parameters.
window.pvDraft=(()=>{
 let delay;
 const ids=new WeakMap();
 function photoId(photo){
  if(!photo)return null;
  if(!ids.has(photo))ids.set(photo,pvUnique());
  return ids.get(photo);
 }
 const ns='portiva:'+new URL(document.baseURI).pathname,by=pmBy;
 let db,key,owner,ready=false,draft=null,skip=false,submitted=false;
 const store=mode=>db.transaction('carts',mode).objectStore('carts');
 function warning(){
  if(by('pvDraftWarning'))return;
  const msg=document.createElement('div');msg.id='pvDraftWarning';msg.role='status';
  msg.textContent=pmText('Bu tarayıcıda taslak kaydedilemedi. Sayfayı yenilemeden işlemini tamamla.','Cannot save your draft. Finish before refreshing.');
  by('pageTop').after(msg);
 }
 function capture(){
  if(window.pvCrew?.choosing)return;
  if(!ready||by('requestForm').style.display!=='block'||!selectedCategory||submitted)return;
  const form=by('productForm');
  const values=Object.fromEntries(new FormData(form));delete values.photo;
  draft={values,category:selectedCategory,photo:photoInput.files[0]||retainedPhoto||null,index:cart.indexOf(editItem)};
 }
 function save(){
  clearTimeout(delay);
  if(!ready)return;
  try{
   checkout();
   if(!db)return;
   const bucket=store('readwrite');
   bucket.transaction.onabort=warning;
   if(!cart.length&&!draft)bucket.delete(key);
   else bucket.put({owner,files:[...cart,draft].filter(x=>x?.photo).map(x=>[photoId(x.photo),x.photo]),time:Date.now()},key);
  }catch{warning()}
 }
 // Text must be durable even if the page closes before the IndexedDB commit.
 function checkout(){
  if(!ready||!key)return;
  const compact=item=>{
   const {photo,...values}=item;
   return {...values,file:photoId(photo)};
  };
  try{
   const contact=Object.fromEntries(new FormData(pvDeliveryForm));
   sessionStorage.setItem(key,JSON.stringify({owner,time:Date.now(),cart:cart.map(compact),draft:draft&&compact(draft),contact,edits:[...pvVesselEdits]}));
  }catch{warning()}
 }
 function ownerChanged(){
  const next=shipAccountUser?.id||'';
  if(!ready||next===owner)return;
  if(owner){
   cart.length=0;draft=null;editItem=retainedPhoto=null;
   by('productForm').reset();updatePhotoPreview();pvDeliveryForm.reset();
   by('trackingForm').reset();by('successRequestNo').textContent='';
   pvRoute.clearPrivate();
   if(by('cartSection').style.display==='block'||by('checkoutSection').style.display==='block')showCart();
   if(by('requestForm').style.display==='block'||by('success').style.display==='block')showHome();
  }
  owner=next;pvFillContact();updateCartCount();window.pvCloud?.start();
 }
 async function start(){
  owner=shipAccountUser?.id||'';
  try{
   key=sessionStorage.getItem(ns);
   if(!key){key=ns+':'+pvUnique();sessionStorage.setItem(ns,key)}
   db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open(ns,1);req.onupgradeneeded=()=>req.result.createObjectStore('carts');
    req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=reject;
   });
   const bucket=store('readwrite'),cutoff=Date.now()-86400000;
   const cursor=bucket.openCursor();
   cursor.onsuccess=()=>{const c=cursor.result;if(c){if(c.value.time<cutoff)c.delete();c.continue()}};
   const data=await new Promise((resolve,reject)=>{
    const read=bucket.get(key);read.onsuccess=()=>resolve(read.result);read.onerror=reject;
   });
   const saved=JSON.parse(sessionStorage.getItem(key)||'null');
   if(saved?.owner===owner&&saved.time>=cutoff){
    const files=new Map();
    if(data?.owner===owner&&data.time>=cutoff){
     for(const [id,file] of data.files||[]){files.set(id,file);ids.set(file,id)}
    }
    const unpack=({file,...item})=>{
     if(file&&!files.has(file)){
      warning();by('pvDraftWarning').textContent=pmText('Bir fotoğraf geri yüklenemedi. Göndermeden önce ürün fotoğraflarını kontrol et.','A photo could not be restored. Check your items before sending.');
     }
     return {...item,photo:files.get(file)||null};
    };
    cart.push(...saved.cart.map(unpack));draft=saved.draft&&unpack(saved.draft);
    updateCartCount();
    if(cart.length){
     pvFillContact();
     if(saved.contact.eta_date?.length===10){
      if(saved.contact.eta_time)saved.contact.eta_date+='T'+saved.contact.eta_time;
      else{
       const f=pvDeliveryForm.elements.eta_date,h=document.createElement('small');
       h.textContent=pmText('Taslakta yalnızca tarih vardı. Saati de seç. ','Your draft had a date only. Please select a time too. ')+saved.contact.eta_date.split('-').reverse().join('.');
       f.closest('.ps-field').append(h);f.addEventListener('input',()=>h.remove(),{once:true});
      }
     }
     for(const [k,v] of Object.entries(saved.contact))if(pvDeliveryForm.elements[k])pvDeliveryForm.elements[k].value=v;
     pvDeliveryForm.querySelector('input[name="pv3speed"]:checked')?.dispatchEvent(new Event('change',{bubbles:true}));
     for(const f of saved.edits)pvVesselEdits.add(f);
    }
   }else{sessionStorage.removeItem(key);store('readwrite').delete(key)}
  }catch{warning()}
  ready=true;ownerChanged();window.pvCloud?.start();
 }
 function restoreProduct(category){
  submitted=false;
  if(!skip&&draft?.category===category){
   const form=by('productForm');
   for(const [k,v] of Object.entries(draft.values))if(form.elements[k])form.elements[k].value=v;
   if(!('product_url' in draft.values))window.pvShop.fillLink(draft.values.description);
   retainedPhoto=draft.photo;editItem=cart[draft.index]||null;
   updatePhotoPreview();pvRefreshEditor();
  }
  skip=false;
 }
 function flush(){capture();save()}
 by('productForm').addEventListener('input',()=>{
  capture();checkout();clearTimeout(delay);delay=setTimeout(save,180);
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 by('productForm').addEventListener('change',flush);
 by('productForm').addEventListener('drop',flush);
 by('productForm').addEventListener('click',e=>{if(e.target.closest('[data-step-qty],.pv-remove-photo'))flush()});
 pvDeliveryForm.addEventListener('input',checkout);
 window.addEventListener('pagehide',flush);
 return {start,save,capture,ownerChanged,restoreProduct,flush,fresh(){skip=true},
  submitted(){draft=null;submitted=true},
  discardEdits(){if(draft?.index>=0)draft=null},
  clearOrder(){draft=null;submitted=true;pvDeliveryForm.reset();by('productForm').reset();editItem=retainedPhoto=null;updatePhotoPreview()}};
})();
