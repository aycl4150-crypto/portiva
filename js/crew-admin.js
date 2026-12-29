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
