window.crewAdmin=(()=>{
 let orders={},loaded=false,available=false;
 const names={neck:'Boyunluk',bag:'Sırt Çantası',beanie:'Bere',cap:'Şapka',flask:'Termos',keys:'Anahtarlık Seti',shirt:'T-Shirt',mask:'Kar Maskesi'};
 const title=s=>names[s.split('-')[0]]+(s.startsWith('shirt-')?' · '+s.slice(6):'');
 const add=(p,k,v='')=>{const e=document.createElement(k);e.textContent=v;p.append(e);return e};
 const rpc=(op,a={})=>managementRPC('pv_crew',{op,a});
 const ref=document.querySelector('[data-tab=settings]'),launch=document.createElement('button');launch.type='button';launch.className='nav-tab';launch.textContent='PORTIVA Puan ve Mağaza';ref.before(launch);
 const dialog=add(document.body,'dialog');dialog.id='crewAdmin';
 const css=add(document.head,'style');css.textContent=`
 #crewAdmin{width:min(94vw,900px);max-height:85dvh;margin:auto;border:0;border-radius:18px;padding:20px;background:#f4f8fb;color:#102943;overflow:auto}
 #crewAdmin::backdrop{background:#061d35aa}
 #crewAdmin form{display:grid;grid-template-columns:1.6fr repeat(4,1fr) auto;gap:10px;align-items:end;border:1px solid #dde5ed;background:white;border-radius:12px;padding:14px;margin:10px 0}
 #crewAdmin label{font-size:12px;min-width:0}#crewAdmin input{width:100%;min-width:0;padding:9px}
 #crewAdmin button{background:#112f4c;color:white;padding:10px;border-radius:8px;margin-right:6px}
 #crewAdmin p{margin:12px 0;font-size:14px}
 @media(max-width:720px){#crewAdmin form{grid-template-columns:1fr 1fr}#crewAdmin strong,#crewAdmin form button{grid-column:1/-1}}
 .crewSlip{border:1px solid #efc59b;background:#fff6eb;color:#703309;border-radius:10px;padding:12px;margin:10px 0;font-size:14px}
 `;
 function label(card,id){
  card.querySelector('.crewSlip')?.remove();const o=orders[id];
  if(!available&&!card.liveOrder?.demo)return;
  if(available&&!o)return;
  const slip=add(card.querySelector(".request-details")||card,'div');slip.className='crewSlip';
  if(!available){slip.textContent='Hediye bilgisi alınamadı. Paketlemeden önce mağazayı yenileyin.';return}
  const dest=card.querySelector(".request-details");if(dest)dest.prepend(slip);
  if(o.gifts.length)add(slip,'strong','Pakete ücretsiz ekle · '+o.gifts.map(title).join(' + '));
  add(slip,'div','Demo net '+o.paid+' TL · Puan indirimi '+o.spent+' TL · Kazanım +'+o.earned+' P · Hediye '+o.giftpts+' P')
 }
 async function sync(){try{await rpc('sync');loaded=true;return true}catch{return false}}
 async function load(){
  if(!loaded)await sync();
  try{const d=await rpc('admin');orders=d.orders||{};available=true;return d}
  catch{available=false;orders={};return null}
  finally{document.querySelectorAll('#requestList .request').forEach(c=>label(c,c.liveOrder?.id))}
 }
 function draw(data){
  const list=add(dialog,'div');
  const neck=data.products.find(r=>r.sku==='neck');
  if(!neck){
   const warning=add(list,'div');warning.className='crewSlip';
   add(warning,'strong','Boyunluk · Kurulum bekliyor');
   add(warning,'p','Mağaza verisinde neck kaydı bulunamadı. Supabase’de boyunluk SQL güncellemesini çalıştırıp paneli yeniden açın. Kayıt zaten varsa pv_crew fonksiyonunun admin sonucunu kontrol edin.');
  }
  for(const item of neck?[neck,...data.products.filter(r=>r!==neck)]:data.products){
   const f=add(list,'form');const info=add(f,'strong',title(item.sku));if(item.sku==='neck'){
    const photo=document.createElement('img');photo.src='./assets/crew/7.webp?v=2';photo.alt='';photo.width=photo.height=52;photo.style.cssText='display:block;border-radius:9px;margin-bottom:6px';info.prepend(photo);
   }
   add(info,'div','Stok · '+item.stock);
   function field(name,value,min=1,step=1){
    const i=add(add(f,'label',name),'input');i.type='number';i.value=value;i.min=min;i.step=step;i.required=true;return i
   }
   const cost=field('Maliyet ₺',item.cost,0,.01),price=field('Fiyat ₺',item.price),pts=field('Puan',item.pts),delta=field('Stok + / −',0,-item.stock);
   // Recompute from the saved pair, never the intermediate keystrokes.
   price.max=pts.max=2147483647;
   price.addEventListener('input',()=>{
    const value=price.valueAsNumber;
    pts.value=price.validity.valid&&value>0
     ? Math.max(1,Math.round(value*item.pts/item.price)) : '';
   });
   const save=add(f,'button','Kaydet');
   f.onsubmit=async e=>{
    e.preventDefault();if(save.disabled)return;save.disabled=true;f.inert=true;
    try{
     const d=await rpc('edit',{sku:item.sku,stock:item.stock,oldprice:item.price,oldpts:item.pts,oldcost:item.cost,cost:+cost.value,price:+price.value,pts:+pts.value,delta:+delta.value});
     Object.assign(item,d.products.find(v=>v.sku===item.sku));delta.min=-item.stock;delta.value=0;info.lastElementChild.textContent='Stok · '+item.stock;save.textContent='Kaydedildi'
    }catch{save.textContent='Yeniden dene';alert('Kaydedilemedi. Ana yönetici yetkisini kontrol edin ve güncel stok için paneli yeniden açın.')}
    finally{save.disabled=false;f.inert=false}
   };
   f.oninput=()=>save.textContent='Kaydet'
  }
 }
 launch.onclick=async()=>{
  dialog.replaceChildren();dialog.showModal();
  const close=add(dialog,'button','Kapat');close.style.float='right';close.onclick=()=>dialog.close();
  add(dialog,'h2','PORTIVA Puan ve Mağaza');
  const state=add(dialog,'p','Mağaza yükleniyor…');
  const refresh=add(dialog,'button','Teklif maliyetlerini eşitle');refresh.onclick=async()=>{state.textContent=await sync()?'Maliyetler eşitlendi.':'Maliyetler alınamadı. Kurulumu kontrol edin.'};
  const data=await load();if(!state.isConnected)return;
  if(!data){state.textContent='Mağaza açılamadı. SQL kurulumunu ve yetkileri kontrol edin.';return}
  const all=Object.values(orders),sum=k=>all.reduce((v,o)=>v+Number(o[k]),0);
  state.textContent='İptal hariç demo siparişler · Kazanılan '+sum('earned')+' P · İndirim '+sum('spent')+' TL · Hediye maliyeti '+sum('cost')+' TL';
  add(dialog,'p','Fiyat değişince puan, ürünün son kayıtlı fiyat ve puan oranına göre hesaplanır. Kaydetmeden önce puanı değiştirebilirsiniz. Hediye stoğu ödeme onayında düşer. Pozitif sayı ekler, negatif sayı çıkarır. TL ile verilen talepler için stoğu ayrıca güncelleyin. Değişiklikler ana yönetici yetkisi gerektirir.');
  draw(data)
 };
 return {sync,load,label}
})();

window.pvExtraAdmin=(()=>{
 let records=new Map(),seq=0;
 const get=r=>records.get(r.request_no);
 function items(r){
  const q=get(r);
  return !q||q.amount?[]:q.items.map((x,i)=>{
   const part=key=>x.note?.split(' · ').find(s=>s.startsWith(key+': '))?.slice(key.length+2)||'';
   return {id:q.token+':'+i,extra:true,product_name:x.name,quantity:x.qty,brand:part('Marka'),model:part('Model'),category:part('Kategori'),description:x.note,photo_path:x.photo_path}
  })
 }
 function events(){
  return requests.filter(r=>get(r)&&!get(r).amount).map(r=>({
   type:'new',priority:4,id:r.id,tab:'orders',extra:true,title:'Yeni ek ürün talebi',
   detail:r.request_no+' · '+get(r).items.map(x=>x.qty+' × '+x.name).join(', ')
  }))
 }
 async function refresh(){
  const v=++seq;
  try{
   const list=await managementRPC('pv_extra',{op:'list',a:{}});
   if(v!==seq)return;
   const next=new Map(list.map(q=>[q.no,q]));
   const changed=next.size!==records.size||list.some(q=>records.get(q.no)?.token!==q.token);
   records=next;
   if(!changed)return;
   renderNotificationPanel();
   for(const card of document.querySelectorAll('#requestList .request'))if(card.liveOrder)mount(card,card.liveOrder);
   if(activeTab==='sourcing'){sourcePopulateItems();sourceRenderRows()}
  }catch(err){console.warn('Ek talepler alınamadı',err.message)}
 }
 function mount(card,r){
  const q=get(r),old=card.querySelector('.extraInline'),grid=card.querySelector('.item-grid');
  if(!grid||old&&old.dataset.key===q?.token)return;
  old?.remove();card.querySelector('.extraFlag')?.remove();
  if(!q)return;
  const flag=document.createElement('span');flag.className='extraFlag';flag.textContent=q.amount?'Ek teklif gönderildi':'Ek ürün talebi';
  card.querySelector('.request-tag').append(flag);
  const block=document.createElement('section');block.className='extraInline';block.dataset.key=q.token;
  grid.after(block);
  block.addEventListener('input',e=>e.stopPropagation());block.addEventListener('change',e=>e.stopPropagation());
  block.innerHTML='<h4>Ek ürün talebi</h4><div class="item-grid"></div><div class="quote-panel"><b>Ek teklif özeti</b><div class="quote-total"></div><div class="quote-profit muted"></div><div class="combined"></div><div class="action-row"><button type="button" class="extraSend">Ek teklifi gönder</button></div><div class="inline-feedback" role="status"></div></div>';
  if(q.amount){
   block.replaceChildren();
   const heading=document.createElement('strong');heading.textContent='Ek teklif gönderildi · Müşteri onayı bekleniyor';block.append(heading);
   q.items.forEach((x,i)=>{const line=document.createElement('p');line.textContent=x.qty+' × '+x.name+' · '+fmtMoney(x.qty*q.prices[i]);block.append(line)});
   block.append('Ek tutar '+fmtMoney(q.amount)+' · Yeni toplam '+fmtMoney(+q.base+q.amount));return
  }
  const rows=[];
  function calc(){
   const result=recalcQuote(block);
   block.querySelector('.combined').textContent='Mevcut sipariş '+fmtMoney(q.base)+(result.complete?' · Yeni toplam '+fmtMoney(+q.base+result.total):'')
  }
  for(const [index,item] of items(r).entries()){
   const row=document.createElement('div');row.className='item-card';row.dataset.qty=item.quantity;row.dataset.itemId=item.id;
      const details=[["Marka",item.brand],["Model",item.model],["Beden",item.size],["Renk",item.color],["Özellikler",item.specs],["Paket",item.package_preference],["Açıklama",item.description]].map(([k,v])=>makeDetail(k,v)).filter(Boolean).join(" · ");
   row.innerHTML=`<div class="item-head"><div><div class="item-title">${index+1}. ${escapeHTML(item.product_name||"Ürün")}</div><div class="item-desc">${escapeHTML(item.category||"Diğer")} · ${escapeHTML(item.quantity||1)} adet</div></div></div><div class="item-desc">${details}</div><div class="item-photo"></div>
    <div class="offer-editor"><label>Teklif edilen ürün görseli URL'si<input class="offer-image" type="url" placeholder="https://..." value="${escapeHTML(item.offer_image_url||'')}"></label><label>Veya bilgisayardan fotoğraf yükle<input class="offer-file" type="file" accept="image/jpeg,image/png,image/webp"></label><label>Ürün satın alma / inceleme bağlantısı<input class="offer-link" type="url" placeholder="https://..." value="${escapeHTML(item.offer_product_url||'')}"></label><label>Müşteriye ürün açıklaması<textarea class="offer-description" maxlength="1500" placeholder="Marka, model, garanti, renk, ürün durumu...">${escapeHTML(item.offer_description||'')}</textarea></label><div class="offer-preview"></div></div>
   <div class="price-grid"><label>Alış birim fiyatı (₺)<input class="buy-price" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00" value="${item.cost_price??""}"></label><label>Satış birim fiyatı (₺)<input class="sale-price" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00" value="${item.sale_price??""}"></label><label>Ürün toplamı<div class="price-output line-total">—</div></label></div><div class="price-suggestion"><div class="suggestion-info">Alış fiyatını girince önerilen satış fiyatı burada görünecek.</div><button type="button" class="apply-suggestion" disabled>Öneriyi Uygula</button></div>`;

   row.querySelector('.item-title').prepend('Ek ürün · ');
   const btn=document.createElement('button');btn.type='button';btn.className='pv-research';btn.textContent='Araştır';
   btn.onclick=()=>openItemResearch(r,item,btn);row.querySelector('.item-title').append(btn);
   if(/^[a-f0-9-]{36}[.](jpg|png|webp|jpeg)$/.test(item.photo_path||'')){
    db.storage.from('product-photos').createSignedUrl(item.photo_path,900).then(({data})=>{
     if(data?.signedUrl){const img=new Image();img.className='photo';img.alt='Ürün fotoğrafı';img.src=data.signedUrl;row.querySelector('.item-photo').append(img)}
    })
   }
   row.querySelector('.buy-price').oninput=()=>{updatePriceSuggestion(row);calc()};
   row.querySelector('.sale-price').oninput=calc;
   row.querySelector('.apply-suggestion').onclick=()=>{row.querySelector('.sale-price').value=row.dataset.suggestedSale;calc()};
   updatePriceSuggestion(row);rows.push(row);block.querySelector('.item-grid').append(row)
  }
  calc();
  const send=block.querySelector('.extraSend'),feedback=block.querySelector('.inline-feedback');
  send.onclick=async()=>{
   if(send.disabled)return;
   feedback.textContent='';send.disabled=true;
   try{
    const offers=[],prices=[],costs=[];
    for(const row of rows){
     const cost=row.querySelector('.buy-price'),price=row.querySelector('.sale-price');
     if(!cost.checkValidity()||!price.checkValidity()||!(+cost.value>0&&+price.value>0))throw Error('Her ürün için geçerli alış ve satış fiyatı girin.');
     costs.push(+cost.value);prices.push(+price.value);
     const link=row.querySelector('.offer-link').value.trim(),description=row.querySelector('.offer-description').value.trim();
     let image=row.querySelector('.offer-image').value.trim();
     const file=row.querySelector('.offer-file').files[0];
     if(file){
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)throw Error('JPG, PNG veya WebP seçin. En fazla 5 MB.');
      const path=r.id+'/'+crypto.randomUUID()+'/'+crypto.randomUUID()+'.'+file.type.split('/')[1].replace('jpeg','jpg');
      const storage=db.storage.from('shipshop-offer-images'),{error}=await storage.upload(path,file,{contentType:file.type});
      if(error)throw error;image=storage.getPublicUrl(path).data.publicUrl
     }
     if([link,image].some(s=>s&&!/^https:\/\//.test(s)))throw Error('Bağlantılar https:// ile başlamalı.');
     offers.push({image,link,description})
    }
    await managementRPC('pv_extra_admin',{op:'price',a:{no:q.no,token:q.token,costs,prices,offers}});
    feedback.textContent='Ek teklif gönderildi.';await refresh()
   }catch(e){feedback.textContent=e.message;send.disabled=false}
  }
 }
 function source(name,args){
  const key=args.p_item_id||sourceEl('sourceItem').value;
  return key.includes(':')?db.rpc('pv_extra_admin',{op:name,a:{...args,p_item_id:key}}):db.rpc(name,args)
 }
 return {items,events,mount,refresh,source}
})();
